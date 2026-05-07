import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withApiAdmin, withApiUser } from "@/lib/api";

export async function GET() {
  const { user, response } = await withApiUser();
  if (response || !user) return response;

  const projects = await prisma.project.findMany({
    include: {
      owner: { select: { id: true, name: true, email: true } },
      tasks: { select: { id: true, status: true } }
    },
    orderBy: { createdAt: "desc" }
  });

  return NextResponse.json({ projects });
}

export async function POST(request: Request) {
  const { user, response } = await withApiAdmin();
  if (response || !user) return response;

  const body = await request.json();
  const name = String(body.name ?? "").trim();

  if (!name) {
    return NextResponse.json({ error: "Project name is required" }, { status: 400 });
  }

  const project = await prisma.project.create({
    data: {
      name,
      description: body.description ? String(body.description) : null,
      ownerId: user.id
    }
  });

  return NextResponse.json({ project }, { status: 201 });
}
