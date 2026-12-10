import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { readAdminSession } from "../session";
import LoginForm from "./login-form";

export const metadata: Metadata = {
  title: "Masuk sebagai admin",
};

export default async function AdminLoginPage() {
  if (await readAdminSession()) redirect("/admin");

  return <LoginForm />;
}
