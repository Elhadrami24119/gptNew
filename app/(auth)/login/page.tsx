import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <h1 className="mb-1 text-xl font-semibold text-zinc-900 dark:text-zinc-50">
        Welcome back
      </h1>
      <p className="mb-6 text-sm text-zinc-500 dark:text-zinc-400">
        Sign in to your account
      </p>
      <LoginForm />
    </div>
  );
}
