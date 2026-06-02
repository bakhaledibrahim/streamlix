"use client";

import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { User, Settings as SettingsIcon, LogOut, Palette, Globe, Language } from "lucide-react";

export default function SettingsPage() {
  const { isAuthenticated, user } = useAuthStore();
  const { logout } = useAuth();
  const router = useRouter();

  if (!isAuthenticated) {
    router.push("/auth/login");
    return null;
  }

  return (
    <div className="max-w-2xl mx-auto px-4 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-8">Settings</h1>

      <div className="space-y-6">
        <div className="glass rounded-2xl p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <User className="w-5 h-5 text-primary-light" />
            Profile
          </h2>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-2xl font-bold">
                {user?.username?.[0]?.toUpperCase()}
              </div>
              <div>
                <p className="font-medium">{user?.username}</p>
                <p className="text-sm text-white/40">{user?.email}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/5 rounded-xl p-3">
                <p className="text-xs text-white/40">Country</p>
                <p className="font-medium">{user?.country || "Not set"}</p>
              </div>
              <div className="bg-white/5 rounded-xl p-3">
                <p className="text-xs text-white/40">Language</p>
                <p className="font-medium uppercase">{user?.language || "EN"}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="glass rounded-2xl p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Palette className="w-5 h-5 text-accent" />
            Appearance
          </h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span>Theme</span>
              <span className="px-3 py-1 bg-white/10 rounded-full text-sm">Dark</span>
            </div>
          </div>
        </div>

        <div className="glass rounded-2xl p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Globe className="w-5 h-5 text-neon-cyan" />
            Region
          </h2>
          <p className="text-sm text-white/40 mb-4">Content availability varies by region</p>
          <div className="flex items-center justify-between">
            <span>Country</span>
            <span className="px-3 py-1 bg-white/10 rounded-full text-sm">United States</span>
          </div>
        </div>

        <button
          onClick={() => logout()}
          className="w-full py-4 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-2xl flex items-center justify-center gap-2 transition-colors font-medium"
        >
          <LogOut className="w-5 h-5" />
          Sign Out
        </button>
      </div>
    </div>
  );
}
