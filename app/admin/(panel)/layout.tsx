import { Suspense } from "react";
import { AdminNav } from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/auth/session";

async function Guarded({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();
  return (
    <div className="cms-shell">
      <AdminNav email={session.user.email} />
      <main className="cms-main" id="isi">
        {children}
      </main>
    </div>
  );
}

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<p className="cms-main mono muted" role="status">Memeriksa sesi...</p>}>
      <Guarded>{children}</Guarded>
    </Suspense>
  );
}
