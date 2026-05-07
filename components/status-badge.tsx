import { cn } from "@/lib/utils";
import { TaskPriorityValue, TaskStatusValue } from "@/lib/constants";

const statusClasses: Record<TaskStatusValue, string> = {
  PENDING: "bg-amber-50 text-amber-700 ring-amber-200",
  IN_PROGRESS: "bg-blue-50 text-blue-700 ring-blue-200",
  COMPLETED: "bg-emerald-50 text-emerald-700 ring-emerald-200"
};

const priorityClasses: Record<TaskPriorityValue, string> = {
  LOW: "bg-slate-50 text-slate-600 ring-slate-200",
  MEDIUM: "bg-violet-50 text-violet-700 ring-violet-200",
  HIGH: "bg-rose-50 text-rose-700 ring-rose-200"
};

export function StatusBadge({ status }: { status: TaskStatusValue }) {
  return (
    <span className={cn("inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1", statusClasses[status])}>
      {status.replace("_", " ")}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: TaskPriorityValue }) {
  return (
    <span className={cn("inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1", priorityClasses[priority])}>
      {priority}
    </span>
  );
}
