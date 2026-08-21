const ERROR_MAP: Record<string, string> = {
  "email rate limit exceeded":
    "Too many attempts. Please wait a few minutes before trying again.",
  "Invalid login credentials":
    "Incorrect email or password. Please try again.",
  "User already registered":
    "An account with this email already exists. Try signing in instead.",
  "Password should be at least 6 characters":
    "Password must be at least 6 characters.",
  "Unable to validate email address: invalid format":
    "Please enter a valid email address.",
  "Email not confirmed":
    "Please verify your email address before signing in.",
  "For security purposes, you can only request this once every 60 seconds":
    "Please wait a minute before requesting again.",
};

export function friendlyAuthError(message: string): string {
  return ERROR_MAP[message] ?? message;
}
