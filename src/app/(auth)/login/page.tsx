"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Lock, AlertCircle, Loader2, Eye, EyeOff } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { loginUser, clearAuthError } from "@/store/slices/authSlice";

export default function LoginPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector((state) => state.auth);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [clientErrors, setClientErrors] = useState<{
    email?: string;
    password?: string;
  }>({});

  const validate = () => {
    const errors: { email?: string; password?: string } = {};
    if (!email.trim()) {
      errors.email = "Email address is required";
    } else if (!/^\S+@\S+\.\S+$/.test(email)) {
      errors.email = "Please enter a valid email address";
    }

    if (!password) {
      errors.password = "Password is required";
    }

    setClientErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    dispatch(clearAuthError());

    if (!validate()) return;

    const result = await dispatch(
      loginUser({
        email: email.trim(),
        password,
      })
    );

    if (loginUser.fulfilled.match(result)) {
      router.push("/dashboard");
      router.refresh();
    }
  };

  return (
    <div className="w-full max-w-[420px] bg-[#1D1D1D] border border-[#303030] rounded-2xl p-8">
      <div className="mb-7">
        <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-[#5EEAD4] mb-2">
          Mini Project Manager
        </p>
        <h1 className="text-[26px] font-semibold tracking-tight text-[#F5F5F5]">
          Sign in to your account
        </h1>
        <p className="mt-1.5 text-[14px] text-[#A1A1AA]">
          Enter your credentials to access your workspace
        </p>
      </div>

      {error && (
        <div className="mb-6 p-3.5 rounded-xl bg-[#F87171]/10 border border-[#F87171]/25 flex items-start gap-3">
          <AlertCircle className="w-4 h-4 text-[#F87171] shrink-0 mt-0.5" />
          <p className="text-[13px] font-medium text-[#F87171]">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label
            htmlFor="login-email"
            className="block text-[13px] font-medium text-[#A1A1AA] mb-1.5"
          >
            Email Address
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#71717A]">
              <Mail className="w-4 h-4" />
            </div>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (clientErrors.email)
                  setClientErrors((prev) => ({ ...prev, email: undefined }));
              }}
              placeholder="you@example.com"
              className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-[14px] transition-colors bg-[#252525] text-[#F5F5F5] placeholder-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#5EEAD4]/50 focus:border-[#5EEAD4] ${
                clientErrors.email ? "border-[#F87171]" : "border-[#303030]"
              }`}
            />
          </div>
          {clientErrors.email && (
            <p className="mt-1.5 text-[12px] text-[#F87171]">
              {clientErrors.email}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="block text-[13px] font-medium text-[#A1A1AA] mb-1.5"
          >
            Password
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#71717A]">
              <Lock className="w-4 h-4" />
            </div>
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (clientErrors.password)
                  setClientErrors((prev) => ({ ...prev, password: undefined }));
              }}
              placeholder="Enter your password"
              className={`w-full pl-10 pr-10 py-2.5 rounded-xl border text-[14px] transition-colors bg-[#252525] text-[#F5F5F5] placeholder-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#5EEAD4]/50 focus:border-[#5EEAD4] ${
                clientErrors.password ? "border-[#F87171]" : "border-[#303030]"
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#71717A] hover:text-[#F5F5F5] transition-colors"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
          {clientErrors.password && (
            <p className="mt-1.5 text-[12px] text-[#F87171]">
              {clientErrors.password}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full mt-2 py-2.5 px-4 bg-[#5EEAD4] hover:bg-[#5EEAD4]/90 text-[#111111] font-medium text-[14px] rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Signing In...</span>
            </>
          ) : (
            <span>Sign In</span>
          )}
        </button>
      </form>

      <div className="mt-6 pt-5 border-t border-[#303030] text-center">
        <p className="text-[13px] text-[#A1A1AA]">
          Don&apos;t have an account?{" "}
          <Link
            href="/signup"
            className="font-medium text-[#5EEAD4] hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
