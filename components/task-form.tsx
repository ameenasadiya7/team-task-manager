"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { TASK_PRIORITIES } from "@/lib/constants";

type Option = {
  id: string;
  name?: string | null;
  email?: string;
};

export function TaskForm({ projects, users }: { projects: Option[]; users: Option[] }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setLoading(true);
    setError("");

    const form = new FormData(formElement);
    const response = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: form.get("title"),
        description: form.get("description"),
        priority: form.get("priority"),
        dueDate: form.get("dueDate"),
        projectId: form.get("projectId"),
        assignedToId: form.get("assignedToId")
      })
    });

    if (!response.ok) {
      const data = await response.json();
      setError(data.error ?? "Could not create task");
      setLoading(false);
      return;
    }

    formElement.reset();
    setLoading(false);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-slate-950">New task</h2>
      <div className="mt-4 space-y-3">
        <Input name="title" required placeholder="Task title" />
        <Textarea name="description" placeholder="Details" />
        <Select name="projectId" required defaultValue="">
          <option value="" disabled>
            Select project
          </option>
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </Select>
        <Select name="assignedToId" defaultValue="">
          <option value="">Unassigned</option>
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name ?? user.email}
            </option>
          ))}
        </Select>
        <Select name="priority" defaultValue="MEDIUM">
          {TASK_PRIORITIES.map((priority) => (
            <option key={priority} value={priority}>
              {priority}
            </option>
          ))}
        </Select>
        <Input name="dueDate" type="date" />
      </div>
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      <Button className="mt-4 w-full" disabled={loading || projects.length === 0}>
        <Plus className="h-4 w-4" />
        {loading ? "Creating..." : "Create task"}
      </Button>
    </form>
  );
}
