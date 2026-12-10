import { redirect } from "next/navigation";
import { readAdminSession } from "./session";

export default async function AdminDashboardPage() {
  if (!(await readAdminSession())) redirect("/admin/login");

  return (
    <main className="min-h-svh bg-slate-50 px-6 py-12 text-slate-900">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-3xl font-semibold tracking-tight">Dashboard admin</h1>
      </div>
    </main>
  );
}
