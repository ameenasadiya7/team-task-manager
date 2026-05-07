"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type AuthFormProps = {
  mode: "login" | "signup";
};

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const form = new FormData(event.currentTarget);
    const email = String(form.get("email"));
    const password = String(form.get("password"));
    const name = String(form.get("name") ?? "");
    const supabase = createSupabaseBrowserClient();

    if (mode === "signup") {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, name })
      });

      if (!response.ok) {
        const data = await response.json();
        setError(data.error ?? "Could not create account");
        setLoading(false);
        return;
      }
    }

    const result = await supabase.auth.signInWithPassword({ email, password });

    if (result.error) {
      setError(result.error.message);
      setLoading(false);
      return;
    }

    await fetch("/api/auth/me");
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
      <form onSubmit={onSubmit} className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-soft">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
            {mode === "signup" ? "Create your account" : "Welcome back"}
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {mode === "signup" ? "Start managing projects with your team." : "Sign in to manage your work."}
          </p>
        </div>

        <div className="space-y-4">
          {mode === "signup" && (
            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-slate-700">Name</span>
              <Input name="name" autoComplete="name" placeholder="Ameena Patan" />
            </label>
          )}
          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-slate-700">Email</span>
            <Input name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
          </label>
          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-slate-700">Password</span>
            <Input name="password" type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} required minLength={6} />
          </label>
        </div>

        {error && <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

        <Button className="mt-6 w-full" disabled={loading}>
          {loading ? "Please wait..." : mode === "signup" ? "Sign up" : "Sign in"}
        </Button>

        <p className="mt-5 text-center text-sm text-slate-600">
          {mode === "signup" ? "Already have an account?" : "Need an account?"}{" "}
          <Link className="font-medium text-slate-950 underline-offset-4 hover:underline" href={mode === "signup" ? "/login" : "/signup"}>
            {mode === "signup" ? "Sign in" : "Sign up"}
          </Link>
        </p>
      </form>
    </div>
  );
}
