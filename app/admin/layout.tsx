import type { Metadata } from "next";
import "../globals.css";
import "remixicon/fonts/remixicon.css";

export const metadata: Metadata = {
  title: "Dashboard admin",
  icons: { icon: "/favicon.ico" },
  robots: { index: false, follow: false },
};

// Separate root layout: the admin lives outside the localized site.
export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="bg-[#f4f6fc] font-['Segoe_UI',system-ui,sans-serif] text-admin-ink [&_:focus-visible]:outline-admin-accent">
        {children}
      </body>
    </html>
  );
}
