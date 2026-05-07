import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withApiAdmin } from "@/lib/api";

export async function GET() {
  const { response } = await withApiAdmin();
  if (response) return response;

  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true },
    orderBy: { name: "asc" }
  });

  return NextResponse.json({ users });
}
