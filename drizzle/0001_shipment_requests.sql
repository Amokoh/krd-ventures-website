ALTER TYPE "public"."inquiry_type" ADD VALUE 'shipment';--> statement-breakpoint
ALTER TABLE "inquiries" ADD COLUMN "details" jsonb;--> statement-breakpoint
ALTER TABLE "inquiries" ADD COLUMN "shipment_id" uuid;--> statement-breakpoint
ALTER TABLE "inquiries" ADD CONSTRAINT "inquiries_shipment_id_shipments_id_fk" FOREIGN KEY ("shipment_id") REFERENCES "public"."shipments"("id") ON DELETE set null ON UPDATE no action;