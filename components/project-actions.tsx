"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ProjectActions({ projectId }: { projectId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function deleteProject() {
    if (!confirm("Delete this project and all of its tasks?")) return;

    setLoading(true);
    await fetch(`/api/projects/${projectId}`, { method: "DELETE" });
    setLoading(false);
    router.refresh();
  }

  return (
    <Button onClick={deleteProject} disabled={loading} variant="ghost" className="h-9 px-2 text-red-600 hover:bg-red-50 hover:text-red-700" title="Delete project">
      <Trash2 className="h-4 w-4" />
    </Button>
  );
}
