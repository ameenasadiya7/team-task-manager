import { NextResponse } from "next/server";
import { Role, TaskPriority, TaskStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { withApiUser } from "@/lib/api";

type Params = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, { params }: Params) {
  const { user, response } = await withApiUser();
  if (response || !user) return response;

  const { id } = await params;
  const body = await request.json();
  const existing = await prisma.task.findUnique({ where: { id } });

  if (!existing) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }

  if (user.role !== Role.ADMIN && existing.assignedToId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (user.role !== Role.ADMIN) {
    if (!isTaskStatus(body.status)) {
      return NextResponse.json({ error: "Members can update status only" }, { status: 400 });
    }

    const task = await prisma.task.update({
      where: { id },
      data: { status: body.status }
    });

    return NextResponse.json({ task });
  }

  const task = await prisma.task.update({
    where: { id },
    data: {
      title: body.title ? String(body.title) : existing.title,
      description: body.description === undefined ? existing.description : body.description || null,
      status: isTaskStatus(body.status) ? body.status : existing.status,
      priority: isTaskPriority(body.priority) ? body.priority : existing.priority,
      dueDate: body.dueDate === undefined ? existing.dueDate : body.dueDate ? new Date(body.dueDate) : null,
      assignedToId: body.assignedToId === undefined ? existing.assignedToId : body.assignedToId || null,
      projectId: body.projectId ? String(body.projectId) : existing.projectId
    }
  });

  return NextResponse.json({ task });
}

export async function DELETE(_request: Request, { params }: Params) {
  const { user, response } = await withApiUser();
  if (response || !user) return response;

  if (user.role !== Role.ADMIN) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  await prisma.task.delete({ where: { id } });

  return NextResponse.json({ ok: true });
}

function isTaskStatus(value: unknown): value is TaskStatus {
  return typeof value === "string" && Object.values(TaskStatus).includes(value as TaskStatus);
}

function isTaskPriority(value: unknown): value is TaskPriority {
  return typeof value === "string" && Object.values(TaskPriority).includes(value as TaskPriority);
}
