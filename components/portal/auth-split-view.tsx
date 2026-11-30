"use client";

import { GrainGradient } from "@paper-design/shaders-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { localSignInAction, localSignUpAction } from "@/app/(portal)/auth-actions";
import { ArrowUpRightIcon } from "@/components/ui/arrow-up-right";
import { CheckIcon } from "@/components/ui/check";

export type AuthMode = "sign-up" | "sign-in";

export interface AuthSplitViewProps {
  mode: AuthMode;
  defaultEmail?: string;
}

export default function AuthSplitView({
  mode,
  defaultEmail = "",
}: AuthSplitViewProps) {
  const isSignUp = mode === "sign-up";
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState("");
  const [noMarketing, setNoMarketing] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setBusy(true);

    try {
      const normalizedEmail = email.trim().toLowerCase();
      if (isSignUp) {
        const fullName = [firstName.trim(), lastName.trim()]
          .filter(Boolean)
          .join(" ");
        const result = await localSignUpAction({
          email: normalizedEmail,
          password,
          fullName: fullName || undefined,
        });
        if (!result.ok) {
          setMessage(result.message);
          return;
        }
        window.location.href = result.redirectTo;
      } else {
        const result = await localSignInAction({
          email: normalizedEmail,
          password,
        });
        if (!result.ok) {
          setMessage(
            "Invalid email or password. Try the demo credentials below or create a new account.",
          );
          return;
        }
        window.location.href = result.redirectTo;
      }
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSocialDemo(provider: "Google" | "Apple") {
    setMessage(null);
    setBusy(true);
    try {
      const demoEmail =
        provider === "Google" ? "google.demo@miux.studio" : "apple.demo@miux.studio";
      const result = await localSignUpAction({
        email: demoEmail,
        password: "12345",
        fullName: `${provider} Demo User`,
      });
      if (result.ok) {
        window.location.href = result.redirectTo;
      }
    } catch {
      setMessage(`Could not continue with ${provider}. Please use email below.`);
    } finally {
      setBusy(false);
    }
  }

  function fillCredentials(
    nextEmail: string,
    nextPassword: string,
    nextFirst = "",
    nextLast = "",
  ) {
    setEmail(nextEmail);
    setPassword(nextPassword);
    if (nextFirst) setFirstName(nextFirst);
    if (nextLast) setLastName(nextLast);
    setMessage(null);
  }

  return (
    <section className="bg-[#F6F5F0] px-3 pb-12 pt-6 text-black antialiased [font-synthesis:none] sm:px-5 sm:pt-8">
      <div className="mx-auto grid min-h-[calc(100vh-9rem)] max-w-[1440px] gap-6 lg:grid-cols-[0.94fr_1.06fr]">
        {/* Left Auth Form Panel */}
        <div className="flex items-center rounded-2xl border border-black/15 bg-white px-6 py-10 sm:px-10 lg:px-14 lg:py-16 xl:px-20">
          <div className="mx-auto w-full max-w-[560px]">
            {/* Mode Switcher: Sign Up / Sign In / Onboarding */}
            <div className="mb-8 inline-flex flex-wrap items-center gap-1.5 rounded-full border border-black/10 bg-[#F6F5F0] p-1 text-xs font-medium">
              <Link
                href="/sign-up"
                className={
                  isSignUp
                    ? "rounded-full bg-[#141414] px-4 py-1.5 text-white transition-colors"
                    : "rounded-full px-4 py-1.5 text-black/65 transition-colors hover:text-black"
                }
              >
                Sign up
              </Link>
              <Link
                href="/sign-in"
                className={
                  !isSignUp
                    ? "rounded-full bg-[#141414] px-4 py-1.5 text-white transition-colors"
                    : "rounded-full px-4 py-1.5 text-black/65 transition-colors hover:text-black"
                }
              >
                Sign in
              </Link>
              <Link
                href="/onboarding"
                className="inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-orange-700 transition-colors hover:bg-orange-500/10"
              >
                <span>Onboarding</span>
                <ArrowUpRightIcon
                  size={12}
                  className="inline-flex items-center justify-center"
                  aria-hidden="true"
                />
              </Link>
            </div>

            <div>
              <h1 className="text-3xl font-medium tracking-[-0.04em] sm:text-4xl lg:text-[42px] lg:leading-[1.05] xl:text-[50px]">
                {isSignUp ? "Create an account" : "Welcome back"}
              </h1>
              <p className="mt-2.5 text-base leading-snug text-black/60 sm:text-lg lg:text-xl">
                {isSignUp
                  ? "Brainstorm in chat, build with Miux Studio"
                  : "Sign in to your Miux workspace or admin dashboard"}
              </p>
            </div>

            {/* Social Buttons */}
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <SocialButton
                icon={<GoogleIcon />}
                label={isSignUp ? "Sign up with Google" : "Sign in with Google"}
                onClick={() => handleSocialDemo("Google")}
                disabled={busy}
              />
              <SocialButton
                icon={<AppleIcon />}
                label={isSignUp ? "Sign up with Apple" : "Sign in with Apple"}
                onClick={() => handleSocialDemo("Apple")}
                disabled={busy}
              />
            </div>

            <div className="my-7 flex items-center gap-4 text-sm font-medium text-black/45">
              <span className="h-px flex-1 bg-black/10" />
              <span>or</span>
              <span className="h-px flex-1 bg-black/10" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {isSignUp && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <FieldBox
                    label="First Name"
                    placeholder="Alex"
                    value={firstName}
                    onChange={setFirstName}
                  />
                  <FieldBox
                    label="Last Name"
                    placeholder="Morgan"
                    value={lastName}
                    onChange={setLastName}
                  />
                </div>
              )}

              <FieldBox
                label="Email"
                placeholder="you@company.com"
                type="email"
                required
                value={email}
                onChange={setEmail}
              />
              <FieldBox
                label="Password"
                placeholder="Enter password"
                type="password"
                required
                value={password}
                onChange={setPassword}
              />

              {isSignUp && (
                <div className="space-y-3 pt-1 text-xs leading-5 text-black/55 sm:text-sm">
                  <CheckboxLine
                    checked={noMarketing}
                    onChange={setNoMarketing}
                  >
                    I don&apos;t want to receive emails about Miux Studio
                    product updates
                  </CheckboxLine>
                  <CheckboxLine
                    checked={acceptedTerms}
                    onChange={setAcceptedTerms}
                  >
                    By creating an account, you agree to our{" "}
                    <Link
                      href="/terms"
                      className="font-medium text-black/75 underline underline-offset-2 hover:text-orange-600"
                    >
                      Terms and Services
                    </Link>{" "}
                    and{" "}
                    <Link
                      href="/privacy"
                      className="font-medium text-black/75 underline underline-offset-2 hover:text-orange-600"
                    >
                      Privacy Policy
                    </Link>
                  </CheckboxLine>
                </div>
              )}

              {message && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-500/20 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
                >
                  {message}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="mt-4 flex h-12 w-full cursor-pointer items-center justify-center rounded-[10px] border border-black/40 bg-black text-base font-medium text-white transition-colors hover:bg-black/85 active:scale-[0.99] disabled:opacity-60 sm:text-lg"
              >
                {busy
                  ? isSignUp
                    ? "Creating account…"
                    : "Signing in…"
                  : isSignUp
                    ? "Create account"
                    : "Sign in"}
              </button>
            </form>

            {/* Visible Dummy / Demo Credentials */}
            <div className="mt-6 rounded-xl border border-orange-500/20 bg-orange-50/70 p-4 text-xs text-[#141414]">
              <p className="font-semibold uppercase tracking-[0.14em] text-orange-700">
                Quick Test / Dummy Accounts (click to fill)
              </p>
              <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() =>
                    fillCredentials("raynabdar@gmail.com", "12345", "Raynabdar", "Admin")
                  }
                  className="flex cursor-pointer flex-col items-start rounded-lg border border-black/10 bg-white px-3 py-2 text-left transition-colors hover:border-orange-500/60"
                >
                  <span className="font-semibold text-[#141414]">Admin Dashboard</span>
                  <span className="font-mono text-[11px] text-[#5C5A55]">
                    raynabdar@gmail.com / 12345
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    fillCredentials("demo@miux.studio", "12345", "Demo", "Client")
                  }
                  className="flex cursor-pointer flex-col items-start rounded-lg border border-black/10 bg-white px-3 py-2 text-left transition-colors hover:border-orange-500/60"
                >
                  <span className="font-semibold text-[#141414]">Demo Client</span>
                  <span className="font-mono text-[11px] text-[#5C5A55]">
                    demo@miux.studio / 12345
                  </span>
                </button>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-xs text-black/60 sm:text-sm">
              {isSignUp ? (
                <span>
                  Already have an account?{" "}
                  <Link
                    href="/sign-in"
                    className="font-medium text-black underline underline-offset-4 hover:text-orange-600"
                  >
                    Sign in
                  </Link>
                </span>
              ) : (
                <span>
                  New to Miux Studio?{" "}
                  <Link
                    href="/sign-up"
                    className="font-medium text-black underline underline-offset-4 hover:text-orange-600"
                  >
                    Create an account
                  </Link>
                </span>
              )}
              <Link
                href="/onboarding"
                className="font-medium text-orange-700 underline-offset-4 hover:underline"
              >
                Or complete project onboarding →
              </Link>
            </div>
          </div>
        </div>

        {/* Right GrainGradient Showcase Panel */}
        <div className="relative flex min-h-[420px] overflow-hidden rounded-2xl bg-black p-8 text-white sm:p-12 lg:min-h-0">
          <GrainGradient
            speed={1}
            scale={1}
            rotation={0}
            offsetX={0}
            offsetY={0}
            softness={0.5}
            intensity={0.5}
            noise={0.25}
            shape="corners"
            frame={2854.5}
            colors={["#FFFFFF", "#FC7819", "#FC7819", "#FFFFFF"]}
            colorBack="#00000000"
            className="absolute inset-0 bg-black"
          />

          <div className="relative z-10 flex h-full w-full flex-col justify-between gap-10">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/25 px-3.5 py-1 text-xs font-medium uppercase tracking-[0.2em] text-white/90 backdrop-blur-sm">
                Miux Studio Portal
              </span>
              <h2 className="mt-6 max-w-[620px] text-5xl font-medium tracking-[-0.05em] text-white sm:text-6xl lg:pt-8 lg:text-[64px] lg:leading-[0.98] xl:text-[70px]">
                Think fast,
                <br />
                Build faster
              </h2>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                href="/onboarding"
                className="inline-flex h-12 items-center justify-center gap-2.5 rounded-[10px] border border-white/30 bg-black/25 px-5 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:border-white/60 hover:bg-black/40 sm:text-base"
              >
                <span>Start guided project onboarding</span>
                <ArrowUpRightIcon
                  size={16}
                  className="inline-flex shrink-0 items-center justify-center"
                  aria-hidden="true"
                />
              </Link>
              <Link
                href="/meeting"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-[10px] border border-white/20 px-5 text-sm font-medium text-white/85 backdrop-blur-sm transition-colors hover:border-white/50 hover:text-white sm:text-base"
              >
                <span>Book a 45-min call</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function SocialButton({
  icon,
  label,
  onClick,
  disabled,
}: {
  icon: ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-black/20 bg-white px-3 text-sm leading-none text-black transition-colors hover:border-black/40 hover:bg-black/[0.03] disabled:opacity-60"
    >
      <span className="shrink-0">{icon}</span>
      <span className="whitespace-nowrap">{label}</span>
    </button>
  );
}

function FieldBox({
  label,
  placeholder,
  value,
  onChange,
  type = "text",
  required = false,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
}) {
  return (
    <label className="flex h-14 items-center justify-between gap-4 rounded-[10px] border border-black/20 bg-white px-4 text-base leading-none transition-colors focus-within:border-orange-500/70 focus-within:ring-2 focus-within:ring-orange-500/15">
      <input
        type={type}
        value={value}
        required={required}
        placeholder={placeholder}
        aria-label={label}
        onChange={(event) => onChange(event.target.value)}
        className="min-w-0 flex-1 truncate bg-transparent text-[#141414] outline-none placeholder:text-black/35"
      />
      <span className="shrink-0 text-xs font-medium uppercase tracking-[0.08em] text-black/60">
        {label}
      </span>
    </label>
  );
}

function CheckboxLine({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <span className="relative mt-0.5 flex size-4 shrink-0 items-center justify-center">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="peer size-full appearance-none rounded-[4px] border border-black/25 bg-white checked:border-black checked:bg-black"
        />
        <CheckIcon
          size={11}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden items-center justify-center text-white peer-checked:inline-flex"
        />
      </span>
      <span>{children}</span>
    </label>
  );
}

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84Z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38Z"
        fill="#EB4335"
      />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M17.05 12.54c-.03-3.02 2.47-4.47 2.58-4.54-1.41-2.06-3.6-2.34-4.38-2.37-1.86-.19-3.64 1.1-4.58 1.1-.95 0-2.42-1.07-3.98-1.04-2.05.03-3.94 1.19-4.99 3.02-2.13 3.69-.54 9.16 1.53 12.15 1.01 1.46 2.22 3.1 3.81 3.04 1.53-.06 2.11-.99 3.96-.99s2.37.99 3.99.96c1.65-.03 2.69-1.49 3.69-2.96 1.16-1.69 1.64-3.33 1.66-3.41-.04-.02-3.2-1.23-3.24-4.87ZM14.03 3.66c.84-1.02 1.41-2.43 1.25-3.84-1.21.05-2.68.81-3.55 1.83-.78.9-1.46 2.34-1.28 3.72 1.35.1 2.73-.69 3.58-1.71Z" />
    </svg>
  );
}
