"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { authApi, userApi } from "@/services/endpoints";
import { useAuthStore } from "@/store/authStore";
import toast from "react-hot-toast";

export function useAuth() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { login: storeLogin, logout: storeLogout, isAuthenticated, user } =
    useAuthStore();

  const loginMutation = useMutation({
    mutationFn: (data: { usernameOrEmail: string; password: string; rememberMe?: boolean }) =>
      authApi.login(data),
    onSuccess: (res) => {
      const { data } = res.data;
      storeLogin(
        { id: data.id, username: data.username, email: data.email, avatar: null, country: null, language: "en", theme: "dark", emailVerified: true, createdAt: "" },
        data.accessToken,
        data.refreshToken
      );
      toast.success("Welcome back!");
      router.push("/");
    },
    onError: () => toast.error("Invalid credentials"),
  });

  const registerMutation = useMutation({
    mutationFn: (data: { username: string; email: string; password: string }) =>
      authApi.register(data),
    onSuccess: (res) => {
      const { data } = res.data;
      storeLogin(
        { id: data.id, username: data.username, email: data.email, avatar: null, country: null, language: "en", theme: "dark", emailVerified: true, createdAt: "" },
        data.accessToken,
        data.refreshToken
      );
      toast.success("Account created! Welcome!");
      router.push("/");
    },
    onError: (err: any) =>
      toast.error(err.response?.data?.message || "Registration failed"),
  });

  const logoutMutation = useMutation({
    mutationFn: () => authApi.logout(),
    onSuccess: () => {
      storeLogout();
      queryClient.clear();
      router.push("/auth/login");
    },
  });

  const profileQuery = useQuery({
    queryKey: ["profile"],
    queryFn: () => userApi.getProfile(),
    enabled: isAuthenticated,
    select: (res) => res.data.data,
  });

  return {
    login: loginMutation.mutate,
    register: registerMutation.mutate,
    logout: logoutMutation.mutate,
    isAuthenticated,
    user,
    profile: profileQuery.data,
    isLoading: loginMutation.isPending,
  };
}
