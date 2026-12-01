"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { inquiryStatusSchema } from "@/lib/admin-validation";
import { setInquiryStatus } from "@/lib/db/queries";

export async function setInquiryStatusAction(formData: FormData) {
  await requireAdmin();
  const status = inquiryStatusSchema.safeParse(formData.get("status"));
  if (!status.success) return;
  await setInquiryStatus(String(formData.get("id") ?? ""), status.data);
  revalidatePath("/admin", "layout");
}
