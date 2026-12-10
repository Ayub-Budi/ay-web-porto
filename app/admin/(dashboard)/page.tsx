import { redirect } from "next/navigation";
import { ComingSoonCard } from "@/components/ui/coming-soon-card";
import { contentReader } from "@/infrastructure/content";
import { BlueArt } from "../blue-art";
import { readAdminSession } from "../session";

const upcomingFeatures = [
  {
    title: "Proyek",
    icon: "folder-3-line",
    description: "Tambahkan proyek dan atur karya yang ditampilkan di portofolio.",
  },
  {
    title: "Pengalaman",
    icon: "briefcase-4-line",
    description: "Perbarui riwayat kerja, peran, dan pencapaian profesional.",
  },
  {
    title: "Keahlian",
    icon: "code-s-slash-line",
    description: "Kelola daftar keahlian dan teknologi yang ditampilkan.",
  },
  {
    title: "Pendidikan",
    icon: "graduation-cap-line",
    description: "Tambahkan riwayat studi, institusi, dan periode pendidikan.",
  },
];

export default async function AdminDashboardPage() {
  if (!(await readAdminSession())) redirect("/admin/login");

  const profile = await contentReader.getProfile("id");

  return (
    <>
      <section id="ringkasan" className="relative isolate overflow-hidden rounded-[22px] bg-[#10236a] px-5 py-7 text-white sm:px-8 sm:py-9">
        <BlueArt />
        <h1 className="text-3xl font-semibold tracking-[-0.045em] sm:text-[2.625rem] sm:leading-tight">
          Ringkasan portofolio
        </h1>
        <p className="mt-2 text-sm font-medium text-[#e1ecff] sm:text-base">
          {profile.name} <span aria-hidden="true">·</span> {profile.role}
        </p>
      </section>

      <section aria-label="Fitur yang sedang disiapkan" className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        {upcomingFeatures.map((feature) => (
          <ComingSoonCard key={feature.title} {...feature} />
        ))}
      </section>

      <div>
        <ComingSoonCard
          title="Komposisi konten"
          description="Kami sedang menyiapkan grafik untuk membandingkan jumlah proyek, pengalaman, keahlian, dan pendidikan dalam satu tampilan."
          preview={
            <div className="relative isolate overflow-hidden rounded-xl border border-indigo-100 bg-[#f5f7ff] px-5 pt-6 pb-4">
              <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_95%_10%,#dce6ff,transparent_68%)]" />
              <div className="relative mx-auto max-w-56">
                <div className="absolute inset-0 flex flex-col justify-between">
                  {["top", "middle", "bottom"].map((line) => (
                    <div key={line} className="border-t border-dashed border-indigo-200" />
                  ))}
                </div>
                <div className="relative grid h-24 grid-cols-4 items-end gap-2 px-3">
                  <span className="h-8 rounded-t-md border border-b-0 border-indigo-200 bg-indigo-100/70" />
                  <span className="h-15 rounded-t-md border border-b-0 border-indigo-200 bg-indigo-100/80" />
                  <span className="h-11 rounded-t-md border border-b-0 border-indigo-200 bg-indigo-100/70" />
                  <span className="h-20 rounded-t-md bg-linear-to-t from-admin-accent to-[#86a9ff]" />
                </div>
              </div>
            </div>
          }
        />

      </div>
    </>
  );
}
