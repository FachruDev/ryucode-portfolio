import type { Metadata } from "next";
import { PasswordForm } from "@/components/admin/PasswordForm";
import { requireAdmin } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Akun" };

// CMS pages wait for the session check and read live data; they are allowed to block.
export const instant = false;

export default async function AccountPage() {
  const session = await requireAdmin();

  return (
    <>
      <div className="cms-head">
        <h1 className="cms-title">Akun</h1>
      </div>
      <p className="cms-hint" style={{ marginTop: 0 }}>
        Masuk sebagai <span className="mono">{session.user.email}</span>.
      </p>
      <PasswordForm email={session.user.email} />
    </>
  );
}
