import { Role, TaskStatus } from "@prisma/client";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ProjectForm } from "@/components/project-form";
import { ProjectActions } from "@/components/project-actions";

export default async function ProjectsPage() {
  const user = await requireUser();
  const projects = await prisma.project.findMany({
    include: {
      owner: { select: { name: true, email: true } },
      tasks: { select: { status: true } }
    },
    orderBy: { createdAt: "desc" }
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-950">Projects</h1>
        <p className="mt-1 text-sm text-slate-600">
          {user.role === Role.ADMIN ? "Create and manage the team's projects." : "Browse team projects and progress."}
        </p>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
        <div className="grid gap-4 md:grid-cols-2">
          {projects.map((project) => {
            const completed = project.tasks.filter((task) => task.status === TaskStatus.COMPLETED).length;
            const total = project.tasks.length;
            const progress = total ? Math.round((completed / total) * 100) : 0;

            return (
              <article key={project.id} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-950">{project.name}</h2>
                    <p className="mt-1 line-clamp-2 text-sm text-slate-600">{project.description ?? "No description"}</p>
                  </div>
                  {user.role === Role.ADMIN && <ProjectActions projectId={project.id} />}
                </div>
                <div className="mt-5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">Progress</span>
                    <span className="font-medium text-slate-950">{progress}%</span>
                  </div>
                  <div className="mt-2 h-2 rounded-full bg-slate-100">
                    <div className="h-2 rounded-full bg-emerald-500" style={{ width: `${progress}%` }} />
                  </div>
                </div>
                <div className="mt-5 flex items-center justify-between text-sm text-slate-600">
                  <span>{total} tasks</span>
                  <span>Owner: {project.owner.name ?? project.owner.email}</span>
                </div>
              </article>
            );
          })}
          {projects.length === 0 && (
            <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 md:col-span-2">
              No projects created yet.
            </div>
          )}
        </div>

        {user.role === Role.ADMIN && <ProjectForm />}
      </div>
    </div>
  );
}
