import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getCurrentUser() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user?.email) {
    return null;
  }

  const name = user.user_metadata?.name ?? user.email.split("@")[0];
  const existingUser = await prisma.user.findUnique({
    where: { supabaseUserId: user.id }
  });

  if (existingUser) {
    return prisma.user.update({
      where: { id: existingUser.id },
      data: { email: user.email, name }
    });
  }

  const userCount = await prisma.user.count();
  const dbUser = await prisma.user.create({
    data: {
      supabaseUserId: user.id,
      email: user.email,
      name,
      role: userCount === 0 ? "ADMIN" : "MEMBER"
    }
  });

  return dbUser;
}

export async function requireUser() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}

export async function requireAdmin() {
  const user = await requireUser();

  if (user.role !== Role.ADMIN) {
    redirect("/dashboard");
  }

  return user;
}

export function isAdmin(role: Role) {
  return role === Role.ADMIN;
}
