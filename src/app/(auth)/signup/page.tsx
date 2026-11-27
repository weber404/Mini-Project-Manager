"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User,
  Mail,
  Lock,
  AlertCircle,
  Loader2,
  Eye,
  EyeOff,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { signupUser, clearAuthError } from "@/store/slices/authSlice";

export default function SignupPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector((state) => state.auth);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [clientErrors, setClientErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});

  const validate = () => {
    const errors: {
      name?: string;
      email?: string;
      password?: string;
      confirmPassword?: string;
    } = {};

    if (!name.trim()) {
      errors.name = "Full name is required";
    } else if (name.trim().length < 2) {
      errors.name = "Name must be at least 2 characters";
    }

    if (!email.trim()) {
      errors.email = "Email address is required";
    } else if (!/^\S+@\S+\.\S+$/.test(email)) {
      errors.email = "Please enter a valid email address";
    }

    if (!password) {
      errors.password = "Password is required";
    } else if (password.length < 6) {
      errors.password = "Password must be at least 6 characters long";
    }

    if (password !== confirmPassword) {
      errors.confirmPassword = "Passwords do not match";
    }

    setClientErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    dispatch(clearAuthError());

    if (!validate()) return;

    const result = await dispatch(
      signupUser({
        name: name.trim(),
        email: email.trim(),
        password,
      })
    );

    if (signupUser.fulfilled.match(result)) {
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
          Create your account
        </h1>
        <p className="mt-1.5 text-[14px] text-[#A1A1AA]">
          Start organizing your projects and tasks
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
            htmlFor="signup-name"
            className="block text-[13px] font-medium text-[#A1A1AA] mb-1.5"
          >
            Full Name
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#71717A]">
              <User className="w-4 h-4" />
            </div>
            <input
              id="signup-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (clientErrors.name)
                  setClientErrors((prev) => ({ ...prev, name: undefined }));
              }}
              placeholder="Jane Doe"
              className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-[14px] transition-colors bg-[#252525] text-[#F5F5F5] placeholder-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#5EEAD4]/50 focus:border-[#5EEAD4] ${
                clientErrors.name ? "border-[#F87171]" : "border-[#303030]"
              }`}
            />
          </div>
          {clientErrors.name && (
            <p className="mt-1.5 text-[12px] text-[#F87171]">
              {clientErrors.name}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="signup-email"
            className="block text-[13px] font-medium text-[#A1A1AA] mb-1.5"
          >
            Email Address
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#71717A]">
              <Mail className="w-4 h-4" />
            </div>
            <input
              id="signup-email"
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
            htmlFor="signup-password"
            className="block text-[13px] font-medium text-[#A1A1AA] mb-1.5"
          >
            Password
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#71717A]">
              <Lock className="w-4 h-4" />
            </div>
            <input
              id="signup-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (clientErrors.password)
                  setClientErrors((prev) => ({ ...prev, password: undefined }));
              }}
              placeholder="At least 6 characters"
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

        <div>
          <label
            htmlFor="signup-confirm-password"
            className="block text-[13px] font-medium text-[#A1A1AA] mb-1.5"
          >
            Confirm Password
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#71717A]">
              <Lock className="w-4 h-4" />
            </div>
            <input
              id="signup-confirm-password"
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (clientErrors.confirmPassword)
                  setClientErrors((prev) => ({
                    ...prev,
                    confirmPassword: undefined,
                  }));
              }}
              placeholder="Repeat your password"
              className={`w-full pl-10 pr-10 py-2.5 rounded-xl border text-[14px] transition-colors bg-[#252525] text-[#F5F5F5] placeholder-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#5EEAD4]/50 focus:border-[#5EEAD4] ${
                clientErrors.confirmPassword
                  ? "border-[#F87171]"
                  : "border-[#303030]"
              }`}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              aria-label={
                showConfirmPassword ? "Hide password" : "Show password"
              }
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#71717A] hover:text-[#F5F5F5] transition-colors"
            >
              {showConfirmPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
          {clientErrors.confirmPassword && (
            <p className="mt-1.5 text-[12px] text-[#F87171]">
              {clientErrors.confirmPassword}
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
              <span>Creating Account...</span>
            </>
          ) : (
            <span>Create Account</span>
          )}
        </button>
      </form>

      <div className="mt-6 pt-5 border-t border-[#303030] text-center">
        <p className="text-[13px] text-[#A1A1AA]">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-[#5EEAD4] hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
