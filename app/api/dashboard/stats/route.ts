import { NextResponse } from "next/server";
import { Role, TaskStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { withApiUser } from "@/lib/api";

export async function GET() {
  const { user, response } = await withApiUser();
  if (response || !user) return response;

  const taskWhere = user.role === Role.ADMIN ? undefined : { assignedToId: user.id };

  const [projects, totalTasks, pending, inProgress, completed, overdue] = await Promise.all([
    user.role === Role.ADMIN ? prisma.project.count() : Promise.resolve(0),
    prisma.task.count({ where: taskWhere }),
    prisma.task.count({ where: { ...taskWhere, status: TaskStatus.PENDING } }),
    prisma.task.count({ where: { ...taskWhere, status: TaskStatus.IN_PROGRESS } }),
    prisma.task.count({ where: { ...taskWhere, status: TaskStatus.COMPLETED } }),
    prisma.task.count({
      where: {
        ...taskWhere,
        status: { not: TaskStatus.COMPLETED },
        dueDate: { lt: new Date() }
      }
    })
  ]);

  return NextResponse.json({
    stats: { projects, totalTasks, pending, inProgress, completed, overdue }
  });
}
