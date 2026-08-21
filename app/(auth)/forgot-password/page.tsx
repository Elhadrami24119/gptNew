import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export default function ForgotPasswordPage() {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <h1 className="mb-1 text-xl font-semibold text-zinc-900 dark:text-zinc-50">
        Reset your password
      </h1>
      <p className="mb-6 text-sm text-zinc-500 dark:text-zinc-400">
        Enter your email and we&apos;ll send you a reset link
      </p>
      <ForgotPasswordForm />
    </div>
  );
}
