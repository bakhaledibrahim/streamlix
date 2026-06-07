"use client";

import { useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { Loader2 } from "lucide-react";

export default function OAuthCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login: storeLogin } = useAuthStore();
  const handled = useRef(false);

  useEffect(() => {
    if (handled.current) return;
    handled.current = true;

    const accessToken = searchParams.get("accessToken");
    const refreshToken = searchParams.get("refreshToken");
    const userId = searchParams.get("userId");
    const username = searchParams.get("username");
    const email = searchParams.get("email");
    const error = searchParams.get("error");

    if (error || !accessToken) {
      router.push("/auth/login?error=oauth_failed");
      return;
    }

    storeLogin(
      { id: Number(userId), username: username || "", email: email || "", avatar: null, country: null, language: "en", theme: "dark", emailVerified: true, createdAt: "" },
      accessToken,
      refreshToken || ""
    );

    router.push("/");
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="w-8 h-8 animate-spin text-primary-light" />
    </div>
  );
}