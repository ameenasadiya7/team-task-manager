import { Role } from "@prisma/client";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { TaskForm } from "@/components/task-form";
import { TaskTable } from "@/components/task-table";

export default async function TasksPage() {
  const user = await requireUser();
  const where = user.role === Role.ADMIN ? undefined : { assignedToId: user.id };

  const [tasks, projects, users] = await Promise.all([
    prisma.task.findMany({
      where,
      include: {
        assignedTo: { select: { id: true, name: true, email: true } },
        project: { select: { id: true, name: true } }
      },
      orderBy: [{ dueDate: "asc" }, { createdAt: "desc" }]
    }),
    prisma.project.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" }
    }),
    prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true },
      orderBy: { name: "asc" }
    })
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-950">Tasks</h1>
        <p className="mt-1 text-sm text-slate-600">
          {user.role === Role.ADMIN ? "Create, assign, edit, and delete team tasks." : "Update the status of tasks assigned to you."}
        </p>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
        <TaskTable tasks={tasks} role={user.role} users={users} projects={projects} />
        {user.role === Role.ADMIN && <TaskForm projects={projects} users={users} />}
      </div>
    </div>
  );
}
