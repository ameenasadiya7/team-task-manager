import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withApiAdmin } from "@/lib/api";

type Params = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, { params }: Params) {
  const { response } = await withApiAdmin();
  if (response) return response;

  const { id } = await params;
  const body = await request.json();
  const name = String(body.name ?? "").trim();

  if (!name) {
    return NextResponse.json({ error: "Project name is required" }, { status: 400 });
  }

  const project = await prisma.project.update({
    where: { id },
    data: {
      name,
      description: body.description ? String(body.description) : null
    }
  });

  return NextResponse.json({ project });
}

export async function DELETE(_request: Request, { params }: Params) {
  const { response } = await withApiAdmin();
  if (response) return response;

  const { id } = await params;
  await prisma.project.delete({ where: { id } });

  return NextResponse.json({ ok: true });
}
