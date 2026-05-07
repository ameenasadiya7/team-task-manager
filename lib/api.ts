import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";

export async function withApiUser() {
  const user = await getCurrentUser();

  if (!user) {
    return {
      user: null,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    };
  }

  return { user, response: null };
}

export async function withApiAdmin() {
  const { user, response } = await withApiUser();

  if (response || !user) {
    return { user: null, response };
  }

  if (user.role !== Role.ADMIN) {
    return {
      user: null,
      response: NextResponse.json({ error: "Forbidden" }, { status: 403 })
    };
  }

  return { user, response: null };
}
