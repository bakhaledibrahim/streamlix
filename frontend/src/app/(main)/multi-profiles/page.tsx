"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import {
  Users, Plus, Pencil, LogIn, Settings, Shield, Star, Film,
  Monitor, Gamepad2, Music, Palette, Trash2, Check,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";

interface Profile {
  id: string;
  name: string;
  avatar: string;
  ageGroup: "kids" | "teen" | "adult";
  color: string;
}

const PROFILES: Profile[] = [
  { id: "p1", name: "You", avatar: "", ageGroup: "adult", color: "from-primary to-accent" },
  { id: "p2", name: "Kids", avatar: "", ageGroup: "kids", color: "from-green-400 to-emerald-500" },
  { id: "p3", name: "Guest", avatar: "", ageGroup: "adult", color: "from-purple-400 to-indigo-500" },
];

const AVATAR_OPTIONS = ["🎬", "🎭", "🎪", "🎤", "🎯", "🎲", "🎨", "🎵", "🎮", "📽️"];
const COLOR_OPTIONS = [
  { from: "from-primary", to: "to-accent", label: "Default" },
  { from: "from-green-400", to: "to-emerald-500", label: "Green" },
  { from: "from-purple-400", to: "to-indigo-500", label: "Purple" },
  { from: "from-red-400", to: "to-rose-500", label: "Red" },
  { from: "from-blue-400", to: "to-cyan-500", label: "Blue" },
  { from: "from-orange-400", to: "to-amber-500", label: "Orange" },
];

export default function MultiProfilesPage() {
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();
  const [profiles, setProfiles] = useState<Profile[]>(PROFILES);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState("");
  const [newAvatar, setNewAvatar] = useState("🎬");
  const [newColor, setNewColor] = useState(COLOR_OPTIONS[0]);

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <Users className="w-16 h-16 text-white/20 mb-4" />
        <h2 className="text-2xl font-bold mb-2">Sign in to manage profiles</h2>
        <p className="text-white/40 mb-6">Create personalized profiles for your family</p>
        <button onClick={() => router.push("/auth/login")} className="btn-primary flex items-center gap-2">
          <LogIn className="w-4 h-4" /> Sign In
        </button>
      </div>
    );
  }

  const handleAddProfile = () => {
    if (!newName.trim()) return toast.error("Enter a profile name");
    setProfiles([...profiles, {
      id: `p${Date.now()}`,
      name: newName.trim(),
      avatar: newAvatar,
      ageGroup: "adult",
      color: `${newColor.from} ${newColor.to}`,
    }]);
    setNewName("");
    setShowAdd(false);
    toast.success("Profile created");
  };

  const handleDelete = (id: string) => {
    if (id === "p1") return toast.error("Cannot delete main profile");
    setProfiles(profiles.filter((p) => p.id !== id));
    toast.success("Profile deleted");
  };

  return (
    <div className="max-w-[800px] mx-auto px-4 lg:px-8 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <div className="flex items-center gap-3 mb-1">
          <Users className="w-7 h-7 text-primary" />
          <h1 className="text-3xl font-bold">Profiles</h1>
        </div>
        <p className="text-white/40 mb-8">Manage who&apos;s who on Streamlix</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {profiles.map((profile, i) => (
            <motion.div key={profile.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
              className={cn("glass-strong rounded-2xl p-6 text-center relative group card-hover-glow",
                editingId === profile.id && "ring-2 ring-primary"
              )}
            >
              {profile.id !== "p1" && (
                <button onClick={() => handleDelete(profile.id)}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-red-500/40"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
              <div className={cn("w-20 h-20 rounded-2xl mx-auto mb-4 bg-gradient-to-br flex items-center justify-center text-3xl", profile.color)}>
                {profile.avatar || profile.name[0]}
              </div>
              <h3 className="text-lg font-bold mb-1">{profile.name}</h3>
              <div className="flex items-center justify-center gap-2 text-xs text-white/40 mb-4">
                <span className={cn("px-2 py-0.5 rounded-full",
                  profile.ageGroup === "kids" ? "bg-green-500/10 text-green-400" :
                  profile.ageGroup === "teen" ? "bg-yellow-500/10 text-yellow-400" :
                  "bg-blue-500/10 text-blue-400"
                )}>
                  {profile.ageGroup === "kids" ? "Kids" : profile.ageGroup === "teen" ? "Teen" : "Adult"}
                </span>
              </div>
              <button onClick={() => toast.success(`${profile.name} profile active`)}
                className="w-full py-2 rounded-xl glass hover:bg-white/10 text-sm transition-colors"
              >
                Switch to {profile.name}
              </button>
            </motion.div>
          ))}

          <motion.button onClick={() => setShowAdd(true)}
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="glass rounded-2xl p-6 text-center border-2 border-dashed border-white/10 hover:border-primary/30 hover:bg-white/[0.03] transition-all min-h-[220px] flex flex-col items-center justify-center gap-3"
          >
            <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center">
              <Plus className="w-8 h-8 text-white/30" />
            </div>
            <p className="text-sm text-white/40 font-medium">Add Profile</p>
          </motion.button>
        </div>

        {showAdd && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="mt-8 glass-strong rounded-2xl p-6 max-w-md mx-auto"
          >
            <h3 className="font-semibold mb-4">New Profile</h3>
            <div className="space-y-4">
              <div>
                <label className="text-xs text-white/40 mb-1 block">Name</label>
                <input type="text" value={newName} onChange={(e) => setNewName(e.target.value)}
                  className="input-glass w-full" placeholder="Profile name" maxLength={20}
                />
              </div>
              <div>
                <label className="text-xs text-white/40 mb-2 block">Avatar</label>
                <div className="flex flex-wrap gap-2">
                  {AVATAR_OPTIONS.map((av) => (
                    <button key={av} onClick={() => setNewAvatar(av)}
                      className={cn("w-10 h-10 rounded-xl text-lg flex items-center justify-center transition-all",
                        newAvatar === av ? "bg-primary/20 ring-2 ring-primary" : "bg-white/5 hover:bg-white/10"
                      )}
                    >{av}</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs text-white/40 mb-2 block">Color Theme</label>
                <div className="flex flex-wrap gap-2">
                  {COLOR_OPTIONS.map((c) => (
                    <button key={c.label} onClick={() => setNewColor(c)}
                      className={cn("w-8 h-8 rounded-lg bg-gradient-to-br transition-all", c.from, c.to,
                        newColor.label === c.label && "ring-2 ring-white"
                      )}
                    />
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={handleAddProfile} className="btn-primary flex-1 py-2.5 rounded-xl text-sm">Create</button>
                <button onClick={() => setShowAdd(false)} className="btn-secondary flex-1 py-2.5 rounded-xl text-sm">Cancel</button>
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
