"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { cn, formatDate } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import {
  Shield, Users, Film, BarChart3, Activity, AlertTriangle,
  DollarSign, TrendingUp, Clock, LogIn, Settings, Eye, EyeOff,
  Check, X, ChevronDown, Search, Download, MessageSquare,
} from "lucide-react";
import toast from "react-hot-toast";

type AdminTab = "overview" | "content" | "users" | "reports" | "moderation" | "settings";

const STATS = [
  { label: "Total Users", value: "24,582", change: "+12%", icon: Users, color: "text-blue-400" },
  { label: "Total Movies", value: "8,431", change: "+45", icon: Film, color: "text-primary" },
  { label: "Active Today", value: "4,219", change: "+8%", icon: Activity, color: "text-green-400" },
  { label: "Revenue", value: "$48,291", change: "+18%", icon: DollarSign, color: "text-yellow-400" },
  { label: "Reports", value: "23", change: "-5%", icon: AlertTriangle, color: "text-red-400" },
  { label: "Avg Watch Time", value: "47m", change: "+3m", icon: Clock, color: "text-purple-400" },
];

const RECENT_ACTIVITY = [
  { action: "New user registered", user: "john@email.com", time: "2m ago", type: "user" },
  { action: "Movie added: Dune: Part Two", user: "Admin", time: "15m ago", type: "content" },
  { action: "Report resolved: Spam review", user: "Moderator", time: "32m ago", type: "moderation" },
  { action: "Subscription: Premium annual", user: "sarah@email.com", time: "1h ago", type: "payment" },
  { action: "Flagged content removed", user: "System", time: "2h ago", type: "moderation" },
  { action: "New review reported", user: "user123", time: "3h ago", type: "report" },
];

const PENDING_REPORTS = [
  { id: 1, reporter: "MovieFan42", type: "Spam", content: "Review on Dune: Part Two", date: new Date(), status: "pending" },
  { id: 2, reporter: "ModBot", type: "Inappropriate", content: "User comment on The Bear", date: new Date(Date.now() - 1000 * 60 * 60), status: "pending" },
  { id: 3, reporter: "FilmScholar", type: "Copyright", content: "Uploaded content", date: new Date(Date.now() - 1000 * 60 * 120), status: "pending" },
  { id: 4, reporter: "SeriesBinger", type: "Harassment", content: "Private message", date: new Date(Date.now() - 1000 * 60 * 180), status: "pending" },
];

const FEATURED_TOGGLE = [
  { id: 1, title: "Dune: Part Two", status: "featured", views: "124K" },
  { id: 2, title: "The Bear", status: "featured", views: "89K" },
  { id: 3, title: "Oppenheimer", status: "standard", views: "200K" },
  { id: 4, title: "Poor Things", status: "standard", views: "45K" },
];

export default function AdminPage() {
  const { isAuthenticated, user } = useAuthStore();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");

  const isAdmin = isAuthenticated && (user?.roles?.includes("ROLE_ADMIN") || user?.email?.includes("admin"));

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <Shield className="w-16 h-16 text-white/20 mb-4" />
        <h2 className="text-2xl font-bold mb-2">Sign in to access admin panel</h2>
        <p className="text-white/40 mb-6">Administrator access required</p>
        <button onClick={() => router.push("/auth/login")} className="btn-primary flex items-center gap-2">
          <LogIn className="w-4 h-4" /> Sign In
        </button>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <Shield className="w-16 h-16 text-red-400/40 mb-4" />
        <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
        <p className="text-white/40 mb-6">You don&apos;t have administrator permissions</p>
        <button onClick={() => router.push("/")} className="btn-secondary flex items-center gap-2">
          Go Home
        </button>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "content", label: "Content" },
    { id: "users", label: "Users" },
    { id: "moderation", label: "Moderation" },
    { id: "reports", label: "Reports" },
    { id: "settings", label: "Settings" },
  ];

  const renderOverview = () => (
    <div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
        {STATS.map((stat) => (
          <motion.div key={stat.label} whileHover={{ y: -2 }} className="glass rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <stat.icon className={cn("w-4 h-4", stat.color)} />
              <span className={cn("text-xs font-medium", stat.change.startsWith("+") ? "text-green-400" : "text-red-400")}>{stat.change}</span>
            </div>
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-xs text-white/40 mt-0.5">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass rounded-xl p-5">
          <h3 className="font-semibold mb-3 flex items-center gap-2"><Activity className="w-4 h-4 text-primary" /> Recent Activity</h3>
          <div className="space-y-2">
            {RECENT_ACTIVITY.map((a, i) => (
              <div key={i} className="flex items-center justify-between py-1.5 text-sm border-b border-white/[0.03] last:border-0">
                <div>
                  <p className="text-white/70 text-xs">{a.action}</p>
                  <p className="text-white/30 text-[10px]">{a.user}</p>
                </div>
                <span className="text-[10px] text-white/20">{a.time}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="glass rounded-xl p-5">
          <h3 className="font-semibold mb-3 flex items-center gap-2"><BarChart3 className="w-4 h-4 text-primary" /> Quick Actions</h3>
          <div className="space-y-2">
            {[
              { label: "Add New Movie", icon: Film },
              { label: "Add New TV Show", icon: Film },
              { label: "Review Reports", icon: AlertTriangle },
              { label: "Send Notification", icon: MessageSquare },
              { label: "System Settings", icon: Settings },
            ].map((action) => (
              <button key={action.label} onClick={() => toast.success(`Navigating to ${action.label}`)}
                className="w-full flex items-center gap-3 p-2.5 rounded-xl glass hover:bg-white/10 text-sm transition-colors"
              >
                <action.icon className="w-4 h-4 text-primary" />
                {action.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderContent = () => (
    <div className="glass rounded-xl p-5">
      <h3 className="font-semibold mb-4">Featured Content</h3>
      <div className="space-y-2">
        {FEATURED_TOGGLE.map((item) => (
          <div key={item.id} className="flex items-center justify-between p-3 rounded-xl glass">
            <div className="flex items-center gap-3">
              <Film className="w-4 h-4 text-white/30" />
              <span className="text-sm">{item.title}</span>
              <span className="text-xs text-white/30">{item.views} views</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={cn("text-xs px-2 py-0.5 rounded-full", item.status === "featured" ? "bg-accent/20 text-accent" : "bg-white/5 text-white/30")}>
                {item.status}
              </span>
              <button onClick={() => toast.success(`${item.title} status toggled`)} className="text-xs text-primary-light hover:text-accent transition-colors">Toggle</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderModeration = () => (
    <div className="space-y-3">
      {PENDING_REPORTS.map((report) => (
        <div key={report.id} className="glass rounded-xl p-4 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className={cn("text-[10px] px-2 py-0.5 rounded-full font-medium",
                report.type === "Spam" ? "bg-yellow-500/10 text-yellow-400" :
                report.type === "Inappropriate" ? "bg-red-500/10 text-red-400" :
                report.type === "Copyright" ? "bg-purple-500/10 text-purple-400" : "bg-orange-500/10 text-orange-400"
              )}>{report.type}</span>
              <span className="text-xs text-white/30">{formatDate(report.date)}</span>
            </div>
            <p className="text-sm mt-1.5">{report.content}</p>
            <p className="text-xs text-white/30 mt-0.5">Reported by {report.reporter}</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => toast.success("Report resolved")} className="w-8 h-8 rounded-lg bg-green-500/20 text-green-400 flex items-center justify-center hover:bg-green-500/30 transition-colors"><Check className="w-4 h-4" /></button>
            <button onClick={() => toast.success("Report dismissed")} className="w-8 h-8 rounded-lg bg-red-500/20 text-red-400 flex items-center justify-center hover:bg-red-500/30 transition-colors"><X className="w-4 h-4" /></button>
          </div>
        </div>
      ))}
    </div>
  );

  const renderSettings = () => (
    <div className="glass rounded-xl p-5 space-y-4">
      {[
        { label: "Maintenance Mode", desc: "Disable access for non-admin users" },
        { label: "Registration Open", desc: "Allow new user sign ups" },
        { label: "Content Uploads", desc: "Allow user-submitted content" },
        { label: "Comment Moderation", desc: "Require approval for comments" },
        { label: "Auto-Flag Content", desc: "Automatically flag suspicious content" },
      ].map((setting) => (
        <div key={setting.label} className="flex items-center justify-between py-2">
          <div>
            <p className="text-sm font-medium">{setting.label}</p>
            <p className="text-xs text-white/30">{setting.desc}</p>
          </div>
          <button onClick={() => toast.success(`${setting.label} toggled`)}
            className="w-10 h-5 rounded-full bg-white/20 relative transition-colors"
          >
            <div className="absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform" />
          </button>
        </div>
      ))}
    </div>
  );

  return (
    <div className="max-w-[1200px] mx-auto px-4 lg:px-8 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <div className="flex items-center gap-3 mb-1">
          <Shield className="w-7 h-7 text-primary" />
          <h1 className="text-3xl font-bold">Admin Panel</h1>
        </div>
        <p className="text-white/40 mb-6">Manage your streaming platform</p>

        <div className="pill-nav mb-8">
          {tabs.map((tab) => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={cn("pill-nav-item", activeTab === tab.id && "pill-nav-item-active")}
            >{tab.label}</button>
          ))}
        </div>

        <motion.div key={activeTab} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
          {activeTab === "overview" && renderOverview()}
          {activeTab === "content" && renderContent()}
          {activeTab === "users" && (
            <div className="text-center py-16 glass rounded-2xl">
              <Users className="w-12 h-12 mx-auto text-white/20 mb-3" />
              <p className="text-white/30">User management table would go here</p>
            </div>
          )}
          {activeTab === "moderation" && renderModeration()}
          {activeTab === "reports" && (
            <div className="text-center py-16 glass rounded-2xl">
              <BarChart3 className="w-12 h-12 mx-auto text-white/20 mb-3" />
              <p className="text-white/30">Detailed reports and analytics</p>
            </div>
          )}
          {activeTab === "settings" && renderSettings()}
        </motion.div>
      </motion.div>
    </div>
  );
}
