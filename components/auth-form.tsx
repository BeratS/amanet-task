"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Heart, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const authSchema = z.object({
  name: z.string().optional(),
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
  confirmPassword: z.string().optional(),
});

const signupSchema = authSchema.superRefine((values, context) => {
  if (!values.name?.trim()) {
    context.addIssue({
      code: "custom",
      path: ["name"],
      message: "Enter your name.",
    });
  }

  if (!values.confirmPassword) {
    context.addIssue({
      code: "custom",
      path: ["confirmPassword"],
      message: "Please confirm your password.",
    });
  } else if (values.password !== values.confirmPassword) {
    context.addIssue({
      code: "custom",
      path: ["confirmPassword"],
      message: "Passwords do not match.",
    });
  }
});

type AuthValues = z.infer<typeof authSchema>;

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const [submitted, setSubmitted] = useState(false);
  const isSignup = mode === "signup";
  const router = useRouter();
  const form = useForm<AuthValues>({
    resolver: zodResolver(isSignup ? signupSchema : authSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  function handleSubmit() {
    if (isSignup) {
      router.push("/welcome");
      return;
    }
    setSubmitted(true);
  }

  return (
    <main className="min-h-screen bg-[#f7f8f6] px-4 py-6 text-slate-900 sm:px-6 sm:py-10">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-6xl flex-col">
        <header className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-emerald-800 text-white shadow-sm">
              <ShieldCheck size={19} />
            </span>
            <span className="text-sm font-semibold tracking-tight">
              Amanet <span className="font-medium text-slate-500">Insurance Service</span>
            </span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-slate-500 transition hover:bg-white hover:text-slate-800"
          >
            <ArrowLeft size={14} />
            Back to dashboard
          </Link>
        </header>

        <div className="grid flex-1 items-center gap-10 py-10 lg:grid-cols-[1fr_440px] lg:gap-16">
          <section className="hidden max-w-xl lg:block">
            <span className="mb-5 grid size-12 place-items-center rounded-2xl bg-emerald-100 text-emerald-800">
              <Heart size={22} />
            </span>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-800">
              Thoughtful conversations start here
            </p>
            <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-[-0.04em] text-slate-900">
              Help families explore protection with care.
            </h1>
            <p className="mt-4 max-w-md text-sm leading-7 text-slate-600">
              Prepare for meaningful conversations about life insurance, with clear information and a no-pressure approach.
            </p>
            <div className="mt-8 rounded-2xl border border-emerald-100 bg-white/80 p-5 shadow-sm">
              <p className="text-sm font-semibold text-slate-800">
                Private by design
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-500">
                This sign-in screen is a demo. Authentication is not connected, and credentials are not transmitted or stored.
              </p>
            </div>
          </section>

          <section className="mx-auto w-full max-w-[440px] rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_16px_50px_-30px_rgba(15,23,42,0.28)] sm:p-9">
            <div className="mb-7">
              <p className="text-xs font-semibold text-emerald-800">
                Amanet Insurance Service
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                {isSignup ? "Create your account" : "Welcome back"}
              </h2>
              <p className="mt-1.5 text-sm text-slate-500">
                {isSignup
                  ? "Sign up to get started with Amanet."
                  : "Sign in to continue to your workspace."}
              </p>
            </div>

            <form
              noValidate
              onSubmit={form.handleSubmit(handleSubmit)}
              className="space-y-4"
            >
              {isSignup && (
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Full name
                  </span>
                  <input
                    {...form.register("name")}
                    autoComplete="name"
                    placeholder="Your name"
                    aria-invalid={Boolean(form.formState.errors.name)}
                    className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50"
                  />
                  {form.formState.errors.name && (
                    <span role="alert" className="mt-1 block text-[11px] text-rose-700">
                      {form.formState.errors.name.message}
                    </span>
                  )}
                </label>
              )}

              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Email address
                </span>
                <input
                  {...form.register("email")}
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  aria-invalid={Boolean(form.formState.errors.email)}
                  className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50"
                />
                {form.formState.errors.email && (
                  <span role="alert" className="mt-1 block text-[11px] text-rose-700">
                    {form.formState.errors.email.message}
                  </span>
                )}
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Password
                </span>
                <input
                  {...form.register("password")}
                  type="password"
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  placeholder="At least 8 characters"
                  aria-invalid={Boolean(form.formState.errors.password)}
                  className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50"
                />
                {form.formState.errors.password && (
                  <span role="alert" className="mt-1 block text-[11px] text-rose-700">
                    {form.formState.errors.password.message}
                  </span>
                )}
              </label>

              {isSignup && (
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Confirm password
                  </span>
                  <input
                    {...form.register("confirmPassword")}
                    type="password"
                    autoComplete="new-password"
                    placeholder="Enter your password again"
                    aria-invalid={Boolean(form.formState.errors.confirmPassword)}
                    className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50"
                  />
                  {form.formState.errors.confirmPassword && (
                    <span role="alert" className="mt-1 block text-[11px] text-rose-700">
                      {form.formState.errors.confirmPassword.message}
                    </span>
                  )}
                </label>
              )}

              <button
                type="submit"
                className="cursor-pointer mt-2 h-11 w-full rounded-xl bg-emerald-800 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
              >
                {isSignup ? "Create account" : "Sign in"}
              </button>
            </form>

            {submitted && (
              <p
                role="status"
                className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs leading-5 text-amber-900"
              >
                Demo only: authentication is not connected. Your credentials were not sent or saved.
              </p>
            )}

            <p className="mt-6 text-center text-xs text-slate-500">
              {isSignup ? "Already have an account?" : "New to Amanet?"}{" "}
              <Link
                href={isSignup ? "/login" : "/signup"}
                className="font-semibold text-emerald-800 underline-offset-4 hover:underline"
              >
                {isSignup ? "Sign in" : "Create an account"}
              </Link>
            </p>
          </section>
        </div>

        <footer className="pb-2 text-center text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck size={13} />
            Demo experience · no credentials are stored
          </span>
        </footer>
      </div>
    </main>
  );
}
