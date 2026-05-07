import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  const body = await request.json();
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  const name = String(body.name ?? "").trim();

  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
  }

  if (password.length < 6) {
    return NextResponse.json({ error: "Password must be at least 6 characters" }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  let createdNewAuthUser = true;
  const createResult = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { name }
  });
  let data = createResult.data;
  const error = createResult.error;

  if (error || !data.user) {
    const isDuplicate = error?.message.toLowerCase().includes("already");

    if (!isDuplicate) {
      return NextResponse.json({ error: error?.message ?? "Could not create user" }, { status: 400 });
    }

    const { data: users, error: listError } = await supabase.auth.admin.listUsers({
      page: 1,
      perPage: 1000
    });
    const existingAuthUser = users?.users.find((user) => user.email?.toLowerCase() === email);

    if (listError || !existingAuthUser) {
      return NextResponse.json({ error: listError?.message ?? "This email already exists. Try signing in." }, { status: 400 });
    }

    const updateResult = await supabase.auth.admin.updateUserById(existingAuthUser.id, {
      password,
      email_confirm: true,
      user_metadata: { name }
    });

    if (updateResult.error || !updateResult.data.user) {
      return NextResponse.json({ error: updateResult.error?.message ?? "Could not update existing account" }, { status: 400 });
    }

    data = updateResult.data;
    createdNewAuthUser = false;
  }

  try {
    const existing = await prisma.user.findUnique({
      where: { supabaseUserId: data.user.id }
    });

    if (existing) {
      return NextResponse.json({ user: existing }, { status: 201 });
    }

    const userCount = await prisma.user.count();
    const user = await prisma.user.create({
      data: {
        supabaseUserId: data.user.id,
        email,
        name: name || email.split("@")[0],
        role: userCount === 0 ? "ADMIN" : "MEMBER"
      }
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch {
    if (createdNewAuthUser) {
      await supabase.auth.admin.deleteUser(data.user.id);
    }

    return NextResponse.json(
      {
        error:
          "Account was not created because the database is not connected or Prisma tables are missing. Fix DATABASE_URL/DIRECT_URL and run the Prisma migration."
      },
      { status: 500 }
    );
  }
}
