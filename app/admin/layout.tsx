import type { Metadata } from "next";
import "../globals.css";

export const metadata: Metadata = {
  title: "Dashboard admin",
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
      <body>
        <section>{children}</section>
      </body>
    </html>
  );
}
