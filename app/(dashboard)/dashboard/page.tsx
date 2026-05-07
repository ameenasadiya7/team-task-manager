import { AlertCircle, CheckCircle2, Clock3, FolderKanban, ListTodo, Timer } from "lucide-react";
import { Role } from "@prisma/client";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { StatCard } from "@/components/stat-card";
import { StatusBadge } from "@/components/status-badge";
import { formatDate } from "@/lib/utils";

export default async function DashboardPage() {
  const user = await requireUser();
  const taskWhere = user.role === Role.ADMIN ? undefined : { assignedToId: user.id };

  const [projects, totalTasks, pending, inProgress, completed, overdue, recentTasks] = await Promise.all([
    user.role === Role.ADMIN ? prisma.project.count() : Promise.resolve(0),
    prisma.task.count({ where: taskWhere }),
    prisma.task.count({ where: { ...taskWhere, status: "PENDING" } }),
    prisma.task.count({ where: { ...taskWhere, status: "IN_PROGRESS" } }),
    prisma.task.count({ where: { ...taskWhere, status: "COMPLETED" } }),
    prisma.task.count({
      where: { ...taskWhere, status: { not: "COMPLETED" }, dueDate: { lt: new Date() } }
    }),
    prisma.task.findMany({
      where: taskWhere,
      include: {
        project: { select: { name: true } },
        assignedTo: { select: { name: true, email: true } }
      },
      orderBy: { updatedAt: "desc" },
      take: 6
    })
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-950">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-600">
          {user.role === Role.ADMIN ? "Overview of all team projects and tasks." : "Overview of your assigned work."}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
        {user.role === Role.ADMIN && <StatCard label="Projects" value={projects} icon={<FolderKanban className="h-4 w-4" />} />}
        <StatCard label="Tasks" value={totalTasks} icon={<ListTodo className="h-4 w-4" />} />
        <StatCard label="Pending" value={pending} icon={<Clock3 className="h-4 w-4" />} />
        <StatCard label="In progress" value={inProgress} icon={<Timer className="h-4 w-4" />} />
        <StatCard label="Completed" value={completed} icon={<CheckCircle2 className="h-4 w-4" />} />
        <StatCard label="Overdue" value={overdue} icon={<AlertCircle className="h-4 w-4" />} />
      </div>

      <section className="rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-semibold text-slate-950">Recent tasks</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3">Task</th>
                <th className="px-5 py-3">Project</th>
                <th className="px-5 py-3">Assignee</th>
                <th className="px-5 py-3">Due</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentTasks.map((task) => (
                <tr key={task.id}>
                  <td className="px-5 py-4 font-medium text-slate-950">{task.title}</td>
                  <td className="px-5 py-4 text-slate-600">{task.project.name}</td>
                  <td className="px-5 py-4 text-slate-600">{task.assignedTo?.name ?? task.assignedTo?.email ?? "Unassigned"}</td>
                  <td className="px-5 py-4 text-slate-600">{formatDate(task.dueDate)}</td>
                  <td className="px-5 py-4">
                    <StatusBadge status={task.status} />
                  </td>
                </tr>
              ))}
              {recentTasks.length === 0 && (
                <tr>
                  <td className="px-5 py-8 text-center text-slate-500" colSpan={5}>
                    No tasks yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
