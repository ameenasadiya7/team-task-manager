import { requireUser } from "@/lib/auth";
import { Sidebar } from "@/components/sidebar";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();

  return (
    <div className="min-h-screen bg-slate-100 lg:grid lg:grid-cols-[260px_1fr]">
      <div className="hidden lg:block">
        <Sidebar name={user.name} email={user.email} role={user.role} />
      </div>
      <div className="lg:hidden">
        <div className="border-b border-slate-200 bg-white px-4 py-3">
          <Sidebar name={user.name} email={user.email} role={user.role} />
        </div>
      </div>
      <main className="min-w-0 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
}
