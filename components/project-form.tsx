"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";

export function ProjectForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setLoading(true);
    setError("");

    const form = new FormData(formElement);
    const response = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        description: form.get("description")
      })
    });

    if (!response.ok) {
      const data = await response.json();
      setError(data.error ?? "Could not create project");
      setLoading(false);
      return;
    }

    formElement.reset();
    setLoading(false);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-slate-950">New project</h2>
      <div className="mt-4 space-y-3">
        <Input name="name" required placeholder="Project name" />
        <Textarea name="description" placeholder="Short description" />
      </div>
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      <Button className="mt-4 w-full" disabled={loading}>
        <Plus className="h-4 w-4" />
        {loading ? "Creating..." : "Create project"}
      </Button>
    </form>
  );
}
