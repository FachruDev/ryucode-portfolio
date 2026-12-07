import type { Metadata } from "next";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { requireAdmin } from "@/lib/auth/session";
import { getSiteSettings } from "@/lib/site/queries";

export const metadata: Metadata = { title: "Pengaturan" };

// CMS pages wait for the session check and read live data; they are allowed to block.
export const instant = false;

export default async function SettingsPage() {
  await requireAdmin();
  const settings = await getSiteSettings();

  return (
    <>
      <div className="cms-head">
        <h1 className="cms-title">Pengaturan situs</h1>
      </div>
      <SettingsForm initial={settings} />
    </>
  );
}
