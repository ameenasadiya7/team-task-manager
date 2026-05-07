"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { PriorityBadge, StatusBadge } from "@/components/status-badge";
import { formatDate } from "@/lib/utils";
import { RoleValue, TASK_PRIORITIES, TASK_STATUSES, TaskPriorityValue, TaskStatusValue } from "@/lib/constants";

type UserOption = {
  id: string;
  name: string | null;
  email: string;
};

type ProjectOption = {
  id: string;
  name: string;
};

type TaskRow = {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatusValue;
  priority: TaskPriorityValue;
  dueDate: Date | null;
  assignedToId: string | null;
  projectId: string;
  assignedTo: UserOption | null;
  project: ProjectOption;
};

export function TaskTable({
  tasks,
  role,
  users,
  projects
}: {
  tasks: TaskRow[];
  role: RoleValue;
  users: UserOption[];
  projects: ProjectOption[];
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<TaskRow | null>(null);

  async function updateStatus(taskId: string, status: TaskStatusValue) {
    await fetch(`/api/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });
    router.refresh();
  }

  async function deleteTask(taskId: string) {
    if (!confirm("Delete this task?")) return;

    await fetch(`/api/tasks/${taskId}`, { method: "DELETE" });
    router.refresh();
  }

  async function saveTask(formData: FormData) {
    if (!editing) return;

    await fetch(`/api/tasks/${editing.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: formData.get("title"),
        description: formData.get("description"),
        status: formData.get("status"),
        priority: formData.get("priority"),
        dueDate: formData.get("dueDate"),
        projectId: formData.get("projectId"),
        assignedToId: formData.get("assignedToId")
      })
    });
    setEditing(null);
    router.refresh();
  }

  return (
    <>
      <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3">Task</th>
                <th className="px-5 py-3">Project</th>
                <th className="px-5 py-3">Assignee</th>
                <th className="px-5 py-3">Due</th>
                <th className="px-5 py-3">Priority</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tasks.map((task) => (
                <tr key={task.id}>
                  <td className="px-5 py-4">
                    <p className="font-medium text-slate-950">{task.title}</p>
                    <p className="mt-1 line-clamp-1 text-xs text-slate-500">{task.description ?? "No description"}</p>
                  </td>
                  <td className="px-5 py-4 text-slate-600">{task.project.name}</td>
                  <td className="px-5 py-4 text-slate-600">{task.assignedTo?.name ?? task.assignedTo?.email ?? "Unassigned"}</td>
                  <td className="px-5 py-4 text-slate-600">{formatDate(task.dueDate)}</td>
                  <td className="px-5 py-4">
                    <PriorityBadge priority={task.priority} />
                  </td>
                  <td className="px-5 py-4">
                    <Select
                      value={task.status}
                      onChange={(event) => updateStatus(task.id, event.target.value as TaskStatusValue)}
                      className="h-9 min-w-36"
                    >
                      {TASK_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status.replace("_", " ")}
                        </option>
                      ))}
                    </Select>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      {role === "ADMIN" && (
                        <>
                          <Button onClick={() => setEditing(task)} variant="secondary" className="h-9 px-3">
                            <Pencil className="h-4 w-4" />
                            Edit
                          </Button>
                          <Button onClick={() => deleteTask(task.id)} variant="ghost" className="h-9 px-2 text-red-600 hover:bg-red-50 hover:text-red-700" title="Delete task">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                      {role !== "ADMIN" && <StatusBadge status={task.status} />}
                    </div>
                  </td>
                </tr>
              ))}
              {tasks.length === 0 && (
                <tr>
                  <td className="px-5 py-8 text-center text-slate-500" colSpan={7}>
                    No tasks found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 px-4 py-6">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              saveTask(new FormData(event.currentTarget));
            }}
            className="w-full max-w-xl rounded-lg bg-white p-5 shadow-soft"
          >
            <div className="mb-4">
              <h2 className="text-lg font-semibold text-slate-950">Edit task</h2>
            </div>
            <div className="space-y-3">
              <Input name="title" defaultValue={editing.title} required />
              <Textarea name="description" defaultValue={editing.description ?? ""} />
              <div className="grid gap-3 sm:grid-cols-2">
                <Select name="projectId" defaultValue={editing.projectId}>
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </Select>
                <Select name="assignedToId" defaultValue={editing.assignedToId ?? ""}>
                  <option value="">Unassigned</option>
                  {users.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name ?? user.email}
                    </option>
                  ))}
                </Select>
                <Select name="priority" defaultValue={editing.priority}>
                  {TASK_PRIORITIES.map((priority) => (
                    <option key={priority} value={priority}>
                      {priority}
                    </option>
                  ))}
                </Select>
                <Select name="status" defaultValue={editing.status}>
                  {TASK_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status.replace("_", " ")}
                    </option>
                  ))}
                </Select>
                <Input
                  name="dueDate"
                  type="date"
                  defaultValue={editing.dueDate ? new Date(editing.dueDate).toISOString().slice(0, 10) : ""}
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button type="submit">Save task</Button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
