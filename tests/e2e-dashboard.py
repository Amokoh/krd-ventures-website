import re, sys, json, subprocess
from html.parser import HTMLParser
import requests

BASE = "http://localhost:3200"
results = []
def check(name, cond, detail=""):
    results.append(cond)
    print(("PASS " if cond else "FAIL ") + name + (f"  [{detail}]" if (detail and not cond) else ""))

class FormParser(HTMLParser):
    def __init__(self):
        super().__init__(); self.forms=[]; self.cur=None
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if tag=="form": self.cur={"attrs":a,"hidden":[],"names":set()}; self.forms.append(self.cur)
        elif self.cur is not None and tag in("input","select","textarea") and a.get("name"):
            self.cur["names"].add(a["name"])
            if tag=="input" and a.get("type")=="hidden": self.cur["hidden"].append((a["name"],a.get("value","")))
    def handle_endtag(self, tag):
        if tag=="form": self.cur=None

def forms(html):
    p=FormParser(); p.feed(html); return p.forms

def submit(path, marker, fields, cookie=None, headers=None, index=0):
    """Fetch page, find the form containing input `marker`, post it like a no-JS browser would."""
    h={"Cookie":cookie} if cookie else {}
    page=requests.get(BASE+path, headers=h, allow_redirects=False)
    fs=[f for f in forms(page.text) if marker in f["names"] or any(n==marker for n,_ in f["hidden"])]
    assert fs, f"no form with {marker} on {path} (status {page.status_code})"
    f=fs[index]
    data=[(k,(None,v)) for k,v in f["hidden"]]+[(k,(None,v)) for k,v in fields.items()]
    hh=dict(h); hh.update(headers or {})
    return requests.post(BASE+path, files=data, headers=hh, allow_redirects=False)

def psql(sql):
    return subprocess.run(["psql","-h","localhost","-U","krd","-d","krd_test","-At","-c",sql],
        env={"PGPASSWORD":"krdtest","PATH":"/usr/bin:/bin"},capture_output=True,text=True).stdout.strip()

# ---- login ----
r=submit("/admin/login","email",{"email":"admin@krd.test","password":"wrong password!!"},headers={"X-Forwarded-For":"10.0.0.1"})
check("wrong password rejected", "Incorrect email or password" in r.text and "krd_admin_session" not in r.headers.get("set-cookie",""), r.status_code)
r=submit("/admin/login","email",{"email":"nobody@krd.test","password":"correct horse battery"},headers={"X-Forwarded-For":"10.0.0.1"})
check("wrong email rejected", "Incorrect email or password" in r.text)
r=submit("/admin/login","email",{"email":"  ADMIN@krd.test ","password":"correct horse battery"},headers={"X-Forwarded-For":"10.0.0.2"})
sc=r.headers.get("set-cookie","")
check("correct login redirects to /admin", r.status_code in(303,307) and r.headers.get("location","").endswith("/admin"), (r.status_code, r.headers.get("location")))
m=re.search(r"krd_admin_session=([^;]+)",sc)
check("session cookie set (HttpOnly, SameSite=lax)", bool(m) and "HttpOnly" in sc and "samesite=lax" in sc.lower(), sc[:120])
cookie=f"krd_admin_session={m.group(1)}"

# ---- guards ----
check("tampered cookie rejected", requests.get(BASE+"/admin",headers={"Cookie":cookie[:-3]+"abc"},allow_redirects=False).status_code==307)
check("garbage cookie rejected", requests.get(BASE+"/admin",headers={"Cookie":"krd_admin_session=x.y.z"},allow_redirects=False).status_code==307)
r=requests.get(BASE+"/admin",headers={"Cookie":cookie})
check("overview loads when signed in", r.status_code==200 and "Overview" in r.text and "Shipments in progress" in r.text, r.status_code)
for p in ["/admin/shipments","/admin/shipments/new","/admin/inquiries"]:
    check(f"{p} loads when signed in", requests.get(BASE+p,headers={"Cookie":cookie}).status_code==200)
check("login page redirects when already signed in", requests.get(BASE+"/admin/login",headers={"Cookie":cookie},allow_redirects=False).status_code in(307,308,303))

# ---- create shipment ----
base_fields={"trackingNumber":"","status":"processing","origin":"Nairobi","destination":"Mombasa","estimatedDate":"2026-12-05",
  "customerName":"SECRET CUSTOMER LTD","reference":"PO-8891","notes":"SECRET INTERNAL NOTE","eventDescription":"Order received.","eventLocation":"Nairobi","eventTime":"2026-10-01T09:30"}
r=submit("/admin/shipments/new","origin",base_fields,cookie)
loc=r.headers.get("location","")
check("create shipment redirects to detail", r.status_code in(303,307) and "/admin/shipments/" in loc, (r.status_code,loc))
sid=loc.rsplit("/",1)[-1]
tn=psql(f"select tracking_number from shipments where id='{sid}'")
check("tracking number auto-generated in expected format", bool(re.fullmatch(r"KRD-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}",tn)), tn)
check("first event stored with EAT time converted to UTC", psql(f"select to_char(occurred_at at time zone 'UTC','YYYY-MM-DD HH24:MI') from shipment_events where shipment_id='{sid}'")=="2026-10-01 06:30")
check("estimated delivery stored as end of day EAT", psql(f"select to_char(estimated_delivery at time zone 'UTC','YYYY-MM-DD HH24:MI') from shipments where id='{sid}'")=="2026-12-05 14:00")

# validation + value echo
bad=dict(base_fields, destination="x"*200)
r=submit("/admin/shipments/new","origin",bad,cookie)
check("validation error shown + submitted values echoed back", "Keep this under 120 characters" in r.text and 'value="SECRET CUSTOMER LTD"' in r.text or "SECRET CUSTOMER LTD" in r.text, r.status_code)
check("nothing created on validation error", psql("select count(*) from shipments")=="1")
r=submit("/admin/shipments/new","origin",dict(base_fields,trackingNumber=tn),cookie)
check("duplicate custom tracking number rejected", "already in use" in r.text)
r=submit("/admin/shipments/new","origin",dict(base_fields,trackingNumber="ab cd ef!!"),cookie)
check("invalid tracking number rejected with a clear message", "only letters, numbers and hyphens" in r.text.lower() and psql("select count(*) from shipments")=="1", r.text[:0])
r=submit("/admin/shipments/new","origin",dict(base_fields,trackingNumber="krd-custom-01",destination="Kisumu"),cookie)
check("custom tracking number accepted + uppercased", psql("select count(*) from shipments where tracking_number='KRD-CUSTOM-01'")=="1")

# ---- add events / status sync ----
r=submit(f"/admin/shipments/{sid}","description",{"status":"in_transit","location":"Voi","description":"Passed Voi checkpoint.","occurredAt":"2026-10-02T14:00"},cookie)
check("add update succeeds", "Update added" in r.text, r.status_code)
check("shipment status follows latest event", psql(f"select status from shipments where id='{sid}'")=="in_transit")
r=submit(f"/admin/shipments/{sid}","description",{"status":"delayed","location":"","description":"","occurredAt":""},cookie)
check("update without message rejected", "required" in r.text.lower())
r=submit(f"/admin/shipments/{sid}","description",{"status":"delayed","location":"Mariakani","description":"Delayed by weather.","occurredAt":""},cookie)
check("blank time defaults to now; status -> delayed", psql(f"select status from shipments where id='{sid}'")=="delayed")
# back-dated event must NOT override a newer one
submit(f"/admin/shipments/{sid}","description",{"status":"processing","location":"","description":"Back-dated note.","occurredAt":"2026-09-01T08:00"},cookie)
check("back-dated update does not change current status", psql(f"select status from shipments where id='{sid}'")=="delayed")

r=submit(f"/admin/shipments/{sid}","description",{"status":"delivered","location":"","description":"Typo year","occurredAt":"2099-01-01T00:00"},cookie)
check("future-dated update rejected", "can't be dated in the future" in r.text.replace("&#x27;","'") and psql(f"select status from shipments where id='{sid}'")=="delayed")

# ---- public tracking page ----
pub=requests.get(f"{BASE}/track",params={"number":tn.lower()}).text
check("public tracking finds it (case-insensitive)", tn in pub and "Delayed" in pub and "Passed Voi checkpoint" in pub)
check("no demo banner for real data", "Demo data" not in pub)
check("internal fields NOT exposed publicly", all(x not in pub for x in ["SECRET CUSTOMER","SECRET INTERNAL","PO-8891"]))
check("public page is noindex", "noindex" in pub)
check("unknown number -> not found", "couldn" in requests.get(f"{BASE}/track",params={"number":"KRD-ZZZZ-ZZZZ"}).text.lower())
check("demo numbers don't leak into prod DB mode", "Demo data" not in requests.get(f"{BASE}/track",params={"number":"KRD-DEMO-0001"}).text)

# ---- remove event ----
ev=psql(f"select id from shipment_events where shipment_id='{sid}' and description='Delayed by weather.'")
r=submit(f"/admin/shipments/{sid}","eventId",{},cookie)  # first delete form is newest event
check("remove update succeeds", psql("select count(*) from shipment_events where description='Delayed by weather.'")=="0", r.status_code)
check("status recomputed after removal", psql(f"select status from shipments where id='{sid}'")=="in_transit")

# ---- inquiries ----
r=requests.post(BASE+"/api/quote-request",files={k:(None,v) for k,v in {"fullName":"Jane Wanjiru","company":"Acme Ltd","email":"jane@acme.test","phone":"+254700000001","category":"PPE & Safety","requirements":"500 helmets","quantity":"500","location":"Nakuru"}.items()})
check("quote request accepted (stored; email not configured here)", r.status_code==200 and r.json().get("ok") is True, (r.status_code,r.text))
r=requests.post(BASE+"/api/contact",json={"name":"Peter Otieno","email":"peter@example.test","message":"Do you deliver to Kisumu?"})
check("contact message accepted", r.status_code==200 and r.json().get("ok") is True, (r.status_code,r.text))
r=requests.post(BASE+"/api/contact",json={"name":"","email":"bad","message":""})
check("invalid contact rejected (422)", r.status_code==422)
check("inquiries stored in DB", psql("select count(*) from inquiries")=="2")
lst=requests.get(BASE+"/admin/inquiries",headers={"Cookie":cookie}).text
check("inquiries listed in dashboard", "Jane Wanjiru" in lst and "Peter Otieno" in lst and "Acme Ltd" in lst)
iid=psql("select id from inquiries where name='Jane Wanjiru'")
det=requests.get(f"{BASE}/admin/inquiries/{iid}",headers={"Cookie":cookie}).text
check("inquiry detail shows requirements + mailto", "500 helmets" in det and "mailto:jane@acme.test" in det)
r=submit(f"/admin/inquiries/{iid}","status",{"status":"contacted"},cookie,index=1)  # 2nd form = "Mark contacted"
check("inquiry status change works", psql(f"select status from inquiries where id='{iid}'")=="contacted", psql(f"select status from inquiries where id='{iid}'"))
ov=requests.get(BASE+"/admin",headers={"Cookie":cookie}).text
check("overview reflects live counts", "Peter Otieno" in ov or "Jane Wanjiru" in ov)

# ---- honeypot on existing forms ----
n0=psql("select count(*) from inquiries")
r=requests.post(BASE+"/api/contact",json={"name":"Bot","email":"bot@x.test","message":"buy pills","website":"http://spam.test"})
check("contact honeypot: looks successful to the bot", r.status_code==200 and r.json().get("ok") is True)
r=requests.post(BASE+"/api/quote-request",files={k:(None,v) for k,v in {"fullName":"Bot","company":"Spam","email":"bot@x.test","phone":"+254700000009","category":"ICT","requirements":"spam","website":"x"}.items()})
check("quote honeypot: looks successful to the bot", r.status_code==200 and r.json().get("ok") is True)
check("honeypot submissions are NOT stored", psql("select count(*) from inquiries")==n0)

# ---- shipment requests ----
SR={"fullName":"Grace Mwangi","company":"Highland Tea Co","email":"grace@highland.test","phone":"+254700111222","service":"air",
    "originCountry":"Kenya","originCity":"Nairobi","destinationCountry":"Germany","destinationCity":"Hamburg",
    "cargo":"20 pallets of packaged tea","packages":"20","weightKg":"4500","dimensions":"120 x 80 x 100 cm","dangerousGoods":"yes",
    "pickupDate":"2030-01-15","additional":"Fragile, keep dry"}
r=requests.post(BASE+"/api/shipment-request",json=SR)
check("shipment request accepted", r.status_code==200 and r.json().get("ok") is True, (r.status_code,r.text))
check("stored as type 'shipment' with service as category", psql("select type||'|'||category from inquiries where email='grace@highland.test'")=="shipment|Air freight")
check("route + cargo details stored as JSON", psql("select details->'origin'->>'city'||'>'||(details->'destination'->>'country')||'|'||(details->>'dangerousGoods')||'|'||(details->>'weightKg') from inquiries where email='grace@highland.test'")=="Nairobi>Germany|yes|4500")
bad={
 "missing country":dict(SR,originCountry=""),
 "unknown country":dict(SR,destinationCountry="Atlantis"),
 "weight with units":dict(SR,weightKg="12 kg"),
 "zero packages":dict(SR,packages="0"),
 "past pickup date":dict(SR,pickupDate="2020-01-01"),
 "no dangerous-goods answer":{k:v for k,v in SR.items() if k!="dangerousGoods"},
 "bad service":dict(SR,service="teleport"),
 "empty cargo":dict(SR,cargo="  "),
 "bad email":dict(SR,email="nope"),
}
for label,payload in bad.items():
    r=requests.post(BASE+"/api/shipment-request",json=payload)
    check(f"invalid shipment request rejected: {label}", r.status_code==422, r.status_code)
check("invalid requests were not stored", psql("select count(*) from inquiries where type='shipment'")=="1")
r=requests.post(BASE+"/api/shipment-request",json=dict(SR,website="spam"))
check("shipment honeypot silently dropped", r.status_code==200 and psql("select count(*) from inquiries where type='shipment'")=="1")
r=requests.post(BASE+"/api/shipment-request",data="not json",headers={"content-type":"application/json"})
check("malformed body -> 400", r.status_code==400)

sid2=psql("select id from inquiries where type='shipment'")
lst=requests.get(BASE+"/admin/inquiries",headers={"Cookie":cookie}).text
check("dashboard list shows 'Shipment request'", "Shipment request" in lst and "Grace Mwangi" in lst)
check("type filter: shipment shows it", "Grace Mwangi" in requests.get(BASE+"/admin/inquiries?type=shipment",headers={"Cookie":cookie}).text)
check("type filter: quote hides it", "Grace Mwangi" not in requests.get(BASE+"/admin/inquiries?type=quote",headers={"Cookie":cookie}).text)
det=requests.get(f"{BASE}/admin/inquiries/{sid2}",headers={"Cookie":cookie}).text
check("detail shows route, service and cargo", all(x in det for x in ["Nairobi, Kenya","Hamburg, Germany","Air freight","20 pallets of packaged tea","4500 kg"]))
check("dangerous goods flagged for staff", "check before quoting" in det)
check("detail offers 'Create tracked shipment'", f"/admin/shipments/new?fromInquiry={sid2}" in det)

pre=requests.get(f"{BASE}/admin/shipments/new?fromInquiry={sid2}",headers={"Cookie":cookie}).text
check("create-from-request pre-fills route + customer", all(x in pre for x in ["Nairobi, Kenya","Hamburg, Germany","Grace Mwangi (Highland Tea Co)"]))
check("create-from-request shows the banner", "Creating this from the shipment request" in pre)
qid=psql("select id from inquiries where type='quote' limit 1")
check("a non-shipment inquiry is NOT used for pre-fill", "Creating this from the shipment request" not in requests.get(f"{BASE}/admin/shipments/new?fromInquiry={qid}",headers={"Cookie":cookie}).text)
check("garbage fromInquiry is harmless", requests.get(BASE+"/admin/shipments/new?fromInquiry=not-a-uuid",headers={"Cookie":cookie}).status_code==200)

f2=dict(base_fields,trackingNumber="",origin="Nairobi, Kenya",destination="Hamburg, Germany",customerName="Grace Mwangi (Highland Tea Co)")
r=submit(f"/admin/shipments/new?fromInquiry={sid2}","origin",f2,cookie)
loc2=r.headers.get("location",""); nsid=loc2.rsplit("/",1)[-1]
check("shipment created from the request", r.status_code in(303,307) and "/admin/shipments/" in loc2, (r.status_code,loc2))
check("request is linked to the new shipment", psql(f"select shipment_id from inquiries where id='{sid2}'")==nsid)
check("request moved new -> contacted automatically", psql(f"select status from inquiries where id='{sid2}'")=="contacted")
tn2=psql(f"select tracking_number from shipments where id='{nsid}'")
det=requests.get(f"{BASE}/admin/inquiries/{sid2}",headers={"Cookie":cookie}).text
check("detail now shows the tracking number + 'Email tracking number'", tn2 in det and "Email tracking number" in det and "Create tracked shipment" not in det)
import urllib.parse
check("mailto carries the tracking number and link", urllib.parse.quote(tn2,safe="") in det or tn2 in urllib.parse.unquote(det.replace("&amp;","&")))
check("the new shipment is publicly trackable", tn2 in requests.get(f"{BASE}/track",params={"number":tn2}).text)
r=submit(f"/admin/shipments/new?fromInquiry={sid2}","origin",dict(f2,destination="Somewhere else"),cookie)
check("an already-linked request is not re-linked", psql(f"select shipment_id from inquiries where id='{sid2}'")==nsid)
check("an already-linked request is not offered for pre-fill again", "Creating this from the shipment request" not in requests.get(f"{BASE}/admin/shipments/new?fromInquiry={sid2}",headers={"Cookie":cookie}).text)
psql(f"delete from shipments where id='{nsid}'")
check("deleting the shipment keeps the request (FK set null)", psql(f"select (select count(*) from inquiries where id='{sid2}')||'|'||coalesce((select shipment_id::text from inquiries where id='{sid2}'),'null')")=="1|null")

# ---- public pages for the new feature ----
for path,needle in [("/shipping","Request a shipment"),("/request-shipment","Request a shipment"),("/","Moving something across borders?")]:
    t=requests.get(BASE+path)
    check(f"{path} loads with expected content", t.status_code==200 and needle in t.text, t.status_code)
check("shipping page makes no coverage/speed/price claims", not any(w in requests.get(BASE+"/shipping").text.lower() for w in ["countries worldwide","days","guarantee","cheapest","fastest","from $"]))
check("request form lists countries (Kenya, Germany)", all(c in requests.get(BASE+"/request-shipment").text for c in ["Kenya","Germany"]))
check("nav includes Shipping", "/shipping" in requests.get(BASE+"/").text)
sm=requests.get(BASE+"/sitemap.xml").text
check("sitemap lists the new pages", "/shipping" in sm and "/request-shipment" in sm)

# ---- detail 404s / odd ids ----
check("shipment detail 404 for unknown id", requests.get(BASE+"/admin/shipments/00000000-0000-0000-0000-000000000000",headers={"Cookie":cookie}).status_code==404)
check("shipment detail 404 for non-uuid (no SQL error)", requests.get(BASE+"/admin/shipments/not-a-uuid",headers={"Cookie":cookie}).status_code==404)
check("search with SQL-ish/LIKE chars is safe", requests.get(BASE+"/admin/shipments",params={"q":"%' OR 1=1 --"},headers={"Cookie":cookie}).status_code==200)

# ---- unauthenticated action attempt ----
page=requests.get(BASE+"/admin/shipments/new",headers={"Cookie":cookie}).text
f=[f for f in forms(page) if "origin" in f["names"]][0]
data=[(k,(None,v)) for k,v in f["hidden"]]+[(k,(None,v)) for k,v in dict(base_fields,trackingNumber="KRD-HACK-0001").items()]
before=psql("select count(*) from shipments")
r=requests.post(BASE+"/admin/shipments/new",files=data,allow_redirects=False)   # no cookie
check("server action refuses unauthenticated calls", psql("select count(*) from shipments")==before and psql("select count(*) from shipments where tracking_number='KRD-HACK-0001'")=="0", r.status_code)

# ---- login throttle ----
for i in range(8):
    submit("/admin/login","email",{"email":"admin@krd.test","password":"nope nope nope"},headers={"X-Forwarded-For":"10.9.9.9"})
r=submit("/admin/login","email",{"email":"admin@krd.test","password":"correct horse battery"},headers={"X-Forwarded-For":"10.9.9.9"})
check("login throttled after 8 failures (even with right password)", "Too many failed attempts" in r.text and "krd_admin_session" not in r.headers.get("set-cookie",""))
r=submit("/admin/login","email",{"email":"admin@krd.test","password":"correct horse battery"},headers={"X-Forwarded-For":"10.8.8.8"})
check("other IPs unaffected by the throttle", r.status_code in(303,307))

# ---- delete shipment ----
page=requests.get(f"{BASE}/admin/shipments/{sid}",headers={"Cookie":cookie}).text
delform=[f for f in forms(page) if "id" in f["names"] and "eventId" not in f["names"] and f["names"]=={n for n,_ in f["hidden"]}][0]
data=[(k,(None,v)) for k,v in delform["hidden"]]
r=requests.post(f"{BASE}/admin/shipments/{sid}",files=data,headers={"Cookie":cookie},allow_redirects=False)
check("delete shipment works + cascades events", psql(f"select count(*) from shipments where id='{sid}'")=="0" and psql(f"select count(*) from shipment_events where shipment_id='{sid}'")=="0", r.status_code)
check("deleted tracking number stops working", "couldn" in requests.get(f"{BASE}/track",params={"number":tn}).text.lower())

# ---- logout ----
page=requests.get(BASE+"/admin",headers={"Cookie":cookie}).text
lf=[f for f in forms(page) if f["hidden"] and not f["names"]-{n for n,_ in f["hidden"]}][0]
r=requests.post(BASE+"/admin",files=[(k,(None,v)) for k,v in lf["hidden"]],headers={"Cookie":cookie},allow_redirects=False)
check("logout redirects to login and clears cookie", r.status_code in(303,307) and "login" in r.headers.get("location","") and ("krd_admin_session=;" in r.headers.get("set-cookie","") or "Max-Age=0" in r.headers.get("set-cookie","") or "expires=Thu, 01 Jan 1970" in r.headers.get("set-cookie","")), (r.status_code, r.headers.get("location"), r.headers.get("set-cookie","")[:100]))

print(f"\n{sum(results)}/{len(results)} checks passed")
sys.exit(0 if all(results) else 1)
