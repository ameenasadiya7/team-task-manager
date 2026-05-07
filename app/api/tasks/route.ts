import { NextResponse } from "next/server";
import { Role, TaskPriority, TaskStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { withApiAdmin, withApiUser } from "@/lib/api";

export async function GET() {
  const { user, response } = await withApiUser();
  if (response || !user) return response;

  const tasks = await prisma.task.findMany({
    where: user.role === Role.ADMIN ? undefined : { assignedToId: user.id },
    include: {
      assignedTo: { select: { id: true, name: true, email: true } },
      project: { select: { id: true, name: true } }
    },
    orderBy: [{ dueDate: "asc" }, { createdAt: "desc" }]
  });

  return NextResponse.json({ tasks });
}

export async function POST(request: Request) {
  const { user, response } = await withApiAdmin();
  if (response || !user) return response;

  const body = await request.json();
  const title = String(body.title ?? "").trim();

  if (!title || !body.projectId) {
    return NextResponse.json({ error: "Title and project are required" }, { status: 400 });
  }

  const task = await prisma.task.create({
    data: {
      title,
      description: body.description ? String(body.description) : null,
      status: isTaskStatus(body.status) ? body.status : TaskStatus.PENDING,
      priority: isTaskPriority(body.priority) ? body.priority : TaskPriority.MEDIUM,
      dueDate: body.dueDate ? new Date(body.dueDate) : null,
      assignedToId: body.assignedToId || null,
      projectId: String(body.projectId),
      createdById: user.id
    }
  });

  return NextResponse.json({ task }, { status: 201 });
}

function isTaskStatus(value: unknown): value is TaskStatus {
  return typeof value === "string" && Object.values(TaskStatus).includes(value as TaskStatus);
}

function isTaskPriority(value: unknown): value is TaskPriority {
  return typeof value === "string" && Object.values(TaskPriority).includes(value as TaskPriority);
}
