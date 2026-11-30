import type { Metadata } from "next";
import "./admin.css";

export const metadata: Metadata = {
  title: { default: "CMS", template: "%s · CMS ryucode" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return <div className="cms">{children}</div>;
}
