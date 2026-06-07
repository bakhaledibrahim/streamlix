"use client";

import { useState, useRef, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  User, Lock, Bell, Palette, Play, Accessibility, Shield,
  Camera, ChevronRight, Download, Trash2, Check, X, Eye, EyeOff,
  AlertTriangle, CreditCard, Globe,
} from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { userApi } from "@/services/endpoints";
import { cn, formatDate } from "@/lib/utils";
import Link from "next/link";

type TabId = "profile" | "privacy" | "notifications" | "appearance" | "playback" | "accessibility" | "account" | "subscription";

interface Tab { id: TabId; label: string; icon: React.ElementType; }

const TABS: Tab[] = [
  { id: "profile", label: "Profile", icon: User },
  { id: "privacy", label: "Privacy", icon: Lock },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "playback", label: "Playback", icon: Play },
  { id: "accessibility", label: "Accessibility", icon: Accessibility },
  { id: "account", label: "Account", icon: Shield },
  { id: "subscription", label: "Subscription", icon: CreditCard },
];

const COUNTRIES = [
  { value: "US", label: "United States" }, { value: "GB", label: "United Kingdom" },
  { value: "FR", label: "France" }, { value: "DE", label: "Germany" },
  { value: "ES", label: "Spain" }, { value: "IT", label: "Italy" },
  { value: "JP", label: "Japan" }, { value: "KR", label: "South Korea" },
  { value: "IN", label: "India" }, { value: "BR", label: "Brazil" },
  { value: "CA", label: "Canada" }, { value: "AU", label: "Australia" },
  { value: "MX", label: "Mexico" }, { value: "AE", label: "UAE" },
  { value: "SA", label: "Saudi Arabia" }, { value: "EG", label: "Egypt" },
  { value: "NG", label: "Nigeria" }, { value: "TR", label: "Turkey" },
];

const LANGUAGES = [
  { value: "en", label: "English" }, { value: "fr", label: "French" },
  { value: "es", label: "Spanish" }, { value: "de", label: "German" },
  { value: "ja", label: "Japanese" }, { value: "ko", label: "Korean" },
  { value: "ar", label: "Arabic" }, { value: "hi", label: "Hindi" },
  { value: "pt", label: "Portuguese" }, { value: "ru", label: "Russian" },
  { value: "zh", label: "Chinese" },
];

const ACCENT_COLORS = [
  { name: "purple", class: "bg-[#6C5CE7]" }, { name: "teal", class: "bg-[#00D4AA]" },
  { name: "cyan", class: "bg-[#00D4FF]" }, { name: "pink", class: "bg-[#FF6B9D]" },
  { name: "violet", class: "bg-[#A855F7]" }, { name: "amber", class: "bg-[#F59E0B]" },
];

const EMAIL_FREQUENCIES = [
  { value: "immediately", label: "Immediately" },
  { value: "daily", label: "Daily Digest" },
  { value: "weekly", label: "Weekly Digest" },
];

const CAPTION_SIZES = [
  { value: "small", label: "Small" }, { value: "medium", label: "Medium" }, { value: "large", label: "Large" },
];

function Toggle({ enabled, onChange, label, description }: { enabled: boolean; onChange: (v: boolean) => void; label: string; description?: string }) {
  return (
    <div className="flex items-center justify-between py-3">
      <div className="flex-1 pr-4">
        <p className="text-sm font-medium text-white/90">{label}</p>
        {description && <p className="text-xs text-white/40 mt-0.5">{description}</p>}
      </div>
      <button type="button" role="switch" aria-checked={enabled} onClick={() => onChange(!enabled)} className={cn("relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none", enabled ? "bg-[#6C5CE7]" : "bg-white/10")}>
        <span className={cn("pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out", enabled ? "translate-x-5" : "translate-x-0")} />
      </button>
    </div>
  );
}

function PillNav({ options, value, onChange }: { options: { value: string; label: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="pill-nav">
      {options.map((opt) => (
        <button key={opt.value} onClick={() => onChange(opt.value)} className={cn("pill-nav-item", value === opt.value && "pill-nav-item-active")}>{opt.label}</button>
      ))}
    </div>
  );
}

function SectionCard({ title, icon: Icon, children }: { title: string; icon: React.ElementType; children: React.ReactNode }) {
  return (
    <div className="glass rounded-2xl p-6 space-y-4">
      <h2 className="text-lg font-semibold flex items-center gap-2 text-white/90"><Icon className="w-5 h-5 text-[#6C5CE7]" />{title}</h2>
      {children}
    </div>
  );
}

function Divider() { return <div className="divider" />; }

const DEFAULT_PREFS = {
  privacy: { showActivity: true, showWatchlist: false, showFavorites: false, showReviews: true, showEmail: false },
  notifications: { newEpisode: true, upcomingReleases: true, watchlistUpdates: false, recommendations: true, newFollowers: true, reviewReplies: true, newsletter: false, productUpdates: false, emailFrequency: "immediately" },
  appearance: { accentColor: "purple", fontSize: "medium", reduceMotion: false, reduceTransparency: false },
  playback: { defaultQuality: "auto", autoplayNext: true, autoplayPreviews: false, defaultSubtitle: true, rememberPosition: true },
  accessibility: { captions: true, captionSize: "medium", captionOpacity: 80, highContrast: false, screenReader: false },
};

export default function SettingsPage() {
  const { user, isAuthenticated, setUser, logout } = useAuthStore();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<TabId>("profile");
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [profileForm, setProfileForm] = useState({
    username: user?.username || "",
    email: user?.email || "",
    country: user?.country || "",
    language: user?.language || "en",
    bio: user?.bio || "",
  });

  const [privacySettings, setPrivacySettings] = useState(DEFAULT_PREFS.privacy);
  const [notificationSettings, setNotificationSettings] = useState(DEFAULT_PREFS.notifications);
  const [appearanceSettings, setAppearanceSettings] = useState(DEFAULT_PREFS.appearance);
  const [playbackSettings, setPlaybackSettings] = useState(DEFAULT_PREFS.playback);
  const [accessibilitySettings, setAccessibilitySettings] = useState(DEFAULT_PREFS.accessibility);

  const [newAvatar, setNewAvatar] = useState<string | null>(null);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "", newPassword: "", confirmPassword: "",
  });

  const { data: prefsData } = useQuery({
    queryKey: ["preferences"],
    queryFn: () => userApi.getPreferences(),
    enabled: isAuthenticated,
    select: (res) => res.data?.data?.preferences,
  });

  useEffect(() => {
    if (prefsData) {
      try {
        const parsed = JSON.parse(prefsData);
        if (parsed.privacy) setPrivacySettings({ ...DEFAULT_PREFS.privacy, ...parsed.privacy });
        if (parsed.notifications) setNotificationSettings({ ...DEFAULT_PREFS.notifications, ...parsed.notifications });
        if (parsed.appearance) setAppearanceSettings({ ...DEFAULT_PREFS.appearance, ...parsed.appearance });
        if (parsed.playback) setPlaybackSettings({ ...DEFAULT_PREFS.playback, ...parsed.playback });
        if (parsed.accessibility) setAccessibilitySettings({ ...DEFAULT_PREFS.accessibility, ...parsed.accessibility });
      } catch {}
    }
  }, [prefsData]);

  const updateProfileMutation = useMutation({
    mutationFn: (data: { username: string; country: string; language: string; bio: string }) => userApi.updateProfile(data),
    onSuccess: (res) => { setUser(res.data.data); setNewAvatar(null); toast.success("Profile updated"); },
    onError: () => toast.error("Failed to update profile"),
  });

  const changePasswordMutation = useMutation({
    mutationFn: (data: { currentPassword: string; newPassword: string }) => userApi.changePassword(data),
    onSuccess: () => { toast.success("Password changed"); setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" }); },
    onError: (err: any) => toast.error(err.response?.data?.message || "Failed to change password"),
  });

  const savePreferencesMutation = useMutation({
    mutationFn: (prefs: any) => userApi.updatePreferences(JSON.stringify(prefs)),
    onSuccess: () => toast.success("Preferences saved"),
    onError: () => toast.error("Failed to save preferences"),
  });

  const deleteAccountMutation = useMutation({
    mutationFn: () => userApi.deleteAccount(),
    onSuccess: () => { toast.success("Account deleted"); logout(); },
    onError: () => toast.error("Failed to delete account"),
  });

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="glass rounded-2xl p-8 text-center max-w-md">
          <Shield className="w-12 h-12 text-white/20 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-white/70 mb-2">Authentication Required</h2>
          <p className="text-sm text-white/40 mb-6">Please sign in to access your settings.</p>
          <a href="/auth/login" className="btn-primary inline-block px-8 py-3 rounded-xl">Sign In</a>
        </div>
      </div>
    );
  }

  const handleAvatarClick = () => fileInputRef.current?.click();
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setNewAvatar(reader.result as string);
    reader.readAsDataURL(file);
  };
  const handleSaveProfile = () => {
    const data: any = { username: profileForm.username, country: profileForm.country, language: profileForm.language, bio: profileForm.bio };
    if (newAvatar) data.avatar = newAvatar;
    updateProfileMutation.mutate(data);
  };
  const handleDeleteAccount = () => { deleteAccountMutation.mutate(); setShowDeleteConfirm(false); };
  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) { toast.error("Passwords do not match"); return; }
    if (passwordForm.newPassword.length < 6) { toast.error("Password must be at least 6 characters"); return; }
    changePasswordMutation.mutate({ currentPassword: passwordForm.currentPassword, newPassword: passwordForm.newPassword });
  };

  const saveAllPreferences = () => {
    savePreferencesMutation.mutate({
      privacy: privacySettings,
      notifications: notificationSettings,
      appearance: appearanceSettings,
      playback: playbackSettings,
      accessibility: accessibilitySettings,
    });
  };

  const tabVariants = { enter: { opacity: 0, y: 12 }, center: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -12 } };

  return (
    <div className="min-h-screen pb-16">
      <div className="max-w-4xl mx-auto px-4 lg:px-8 pt-8 lg:pt-12">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl lg:text-4xl font-bold text-gradient">Settings</h1>
          <button onClick={saveAllPreferences} disabled={savePreferencesMutation.isPending} className="btn-primary px-6 py-2.5 rounded-xl text-sm flex items-center gap-2">
            {savePreferencesMutation.isPending ? (<span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />) : (<Check className="w-4 h-4" />)}
            Save All
          </button>
        </div>

        <div className="flex gap-1 overflow-x-auto scrollbar-hide pb-4 -mx-4 px-4 lg:mx-0 lg:px-0 sticky top-0 z-30 bg-[#0B0B0F]/80 backdrop-blur-xl mb-6 rounded-xl py-2">
          <div className="pill-nav flex-nowrap">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={cn("pill-nav-item flex items-center gap-2 px-4 py-2.5 text-sm whitespace-nowrap transition-all", isActive && "pill-nav-item-active")}>
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {activeTab === "profile" && (
            <motion.div key="profile" variants={tabVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }} className="space-y-6">
              <SectionCard title="Profile Information" icon={User}>
                <div className="flex items-center gap-6">
                  <div className="relative group cursor-pointer" onClick={handleAvatarClick}>
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#6C5CE7] to-[#00D4AA] flex items-center justify-center text-3xl font-bold text-white overflow-hidden">
                      {newAvatar || user?.avatar ? (
                        <img src={newAvatar || user!.avatar!} alt="Avatar" className="w-full h-full object-cover" />
                      ) : (
                        user?.username?.[0]?.toUpperCase()
                      )}
                    </div>
                    <div className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"><Camera className="w-6 h-6 text-white" /></div>
                  </div>
                  <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
                  <div>
                    <p className="font-semibold text-white/90">{user?.username}</p>
                    <p className="text-sm text-white/40">{user?.email}</p>
                    <button onClick={handleAvatarClick} className="text-xs text-[#6C5CE7] hover:text-[#00D4AA] transition-colors mt-1">Change photo</button>
                  </div>
                </div>
                <Divider />
                <div className="space-y-4">
                  <div>
                    <label className="text-xs text-white/40 mb-1.5 block">Username</label>
                    <input type="text" value={profileForm.username} onChange={(e) => setProfileForm({ ...profileForm, username: e.target.value })} className="input-glass w-full" placeholder="Your username" />
                  </div>
                  <div>
                    <label className="text-xs text-white/40 mb-1.5 block">Email</label>
                    <input type="email" value={profileForm.email} disabled className="input-glass w-full opacity-50 cursor-not-allowed" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs text-white/40 mb-1.5 block">Country</label>
                      <select value={profileForm.country} onChange={(e) => setProfileForm({ ...profileForm, country: e.target.value })} className="glass-select w-full">
                        <option value="">Select country</option>
                        {COUNTRIES.map((c) => (<option key={c.value} value={c.value}>{c.label}</option>))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-white/40 mb-1.5 block">Language</label>
                      <select value={profileForm.language} onChange={(e) => setProfileForm({ ...profileForm, language: e.target.value })} className="glass-select w-full">
                        {LANGUAGES.map((l) => (<option key={l.value} value={l.value}>{l.label}</option>))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-white/40 mb-1.5 block">Bio</label>
                    <textarea value={profileForm.bio} onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })} className="input-glass w-full min-h-[100px] resize-y" placeholder="Tell us about yourself..." rows={4} />
                  </div>
                  <button onClick={handleSaveProfile} disabled={updateProfileMutation.isPending} className="btn-primary px-8 py-3 rounded-xl text-sm flex items-center gap-2">
                    {updateProfileMutation.isPending ? (<span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />) : (<Check className="w-4 h-4" />)}
                    Save Changes
                  </button>
                </div>
              </SectionCard>
            </motion.div>
          )}

          {activeTab === "privacy" && (
            <motion.div key="privacy" variants={tabVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }} className="space-y-6">
              <SectionCard title="Privacy Settings" icon={Lock}>
                <Toggle label="Show activity on profile" description="Let others see your recent activity" enabled={privacySettings.showActivity} onChange={(v) => setPrivacySettings({ ...privacySettings, showActivity: v })} />
                <Divider />
                <Toggle label="Allow others to see your watchlist" enabled={privacySettings.showWatchlist} onChange={(v) => setPrivacySettings({ ...privacySettings, showWatchlist: v })} />
                <Divider />
                <Toggle label="Allow others to see your favorites" enabled={privacySettings.showFavorites} onChange={(v) => setPrivacySettings({ ...privacySettings, showFavorites: v })} />
                <Divider />
                <Toggle label="Allow others to see your reviews" enabled={privacySettings.showReviews} onChange={(v) => setPrivacySettings({ ...privacySettings, showReviews: v })} />
                <Divider />
                <Toggle label="Show email on profile" description="Display your email on your public profile" enabled={privacySettings.showEmail} onChange={(v) => setPrivacySettings({ ...privacySettings, showEmail: v })} />
              </SectionCard>
              <SectionCard title="Data" icon={Globe}>
                <p className="text-sm text-white/40">Manage your personal data and account</p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button className="btn-secondary px-6 py-2.5 rounded-xl text-sm flex items-center gap-2"><Download className="w-4 h-4" /> Download my data</button>
                  <button onClick={() => setShowDeleteConfirm(true)} className="btn-accent px-6 py-2.5 rounded-xl text-sm flex items-center gap-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 border-red-500/30"><Trash2 className="w-4 h-4" /> Delete account</button>
                </div>
              </SectionCard>
            </motion.div>
          )}

          {activeTab === "notifications" && (
            <motion.div key="notifications" variants={tabVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }} className="space-y-6">
              <SectionCard title="Notification Preferences" icon={Bell}>
                <Toggle label="New episode available" enabled={notificationSettings.newEpisode} onChange={(v) => setNotificationSettings({ ...notificationSettings, newEpisode: v })} />
                <Divider />
                <Toggle label="Upcoming releases" enabled={notificationSettings.upcomingReleases} onChange={(v) => setNotificationSettings({ ...notificationSettings, upcomingReleases: v })} />
                <Divider />
                <Toggle label="Watchlist updates" enabled={notificationSettings.watchlistUpdates} onChange={(v) => setNotificationSettings({ ...notificationSettings, watchlistUpdates: v })} />
                <Divider />
                <Toggle label="Recommendations" enabled={notificationSettings.recommendations} onChange={(v) => setNotificationSettings({ ...notificationSettings, recommendations: v })} />
                <Divider />
                <Toggle label="New followers" enabled={notificationSettings.newFollowers} onChange={(v) => setNotificationSettings({ ...notificationSettings, newFollowers: v })} />
                <Divider />
                <Toggle label="Review replies" enabled={notificationSettings.reviewReplies} onChange={(v) => setNotificationSettings({ ...notificationSettings, reviewReplies: v })} />
                <Divider />
                <Toggle label="Newsletter" enabled={notificationSettings.newsletter} onChange={(v) => setNotificationSettings({ ...notificationSettings, newsletter: v })} />
                <Divider />
                <Toggle label="Product updates" enabled={notificationSettings.productUpdates} onChange={(v) => setNotificationSettings({ ...notificationSettings, productUpdates: v })} />
                <Divider />
                <div>
                  <label className="text-xs text-white/40 mb-1.5 block">Email frequency</label>
                  <select value={notificationSettings.emailFrequency} onChange={(e) => setNotificationSettings({ ...notificationSettings, emailFrequency: e.target.value })} className="glass-select">
                    {EMAIL_FREQUENCIES.map((f) => (<option key={f.value} value={f.value}>{f.label}</option>))}
                  </select>
                </div>
              </SectionCard>
            </motion.div>
          )}

          {activeTab === "appearance" && (
            <motion.div key="appearance" variants={tabVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }} className="space-y-6">
              <SectionCard title="Theme" icon={Palette}>
                <div className="space-y-3">
                  <label className="text-xs text-white/40 block">Accent color</label>
                  <div className="flex gap-3">
                    {ACCENT_COLORS.map((color) => (
                      <button key={color.name} onClick={() => setAppearanceSettings({ ...appearanceSettings, accentColor: color.name })}
                        className={cn("w-9 h-9 rounded-full transition-all", color.class, appearanceSettings.accentColor === color.name ? "ring-2 ring-white ring-offset-2 ring-offset-[#0B0B0F] scale-110" : "opacity-60 hover:opacity-100")} />
                    ))}
                  </div>
                </div>
                <Divider />
                <div className="space-y-3">
                  <label className="text-xs text-white/40 block">Font size</label>
                  <PillNav options={CAPTION_SIZES} value={appearanceSettings.fontSize} onChange={(v) => setAppearanceSettings({ ...appearanceSettings, fontSize: v })} />
                </div>
                <Divider />
                <Toggle label="Reduce motion" description="Minimize animations" enabled={appearanceSettings.reduceMotion} onChange={(v) => setAppearanceSettings({ ...appearanceSettings, reduceMotion: v })} />
                <Divider />
                <Toggle label="Reduce transparency" description="Reduce glass effect transparency" enabled={appearanceSettings.reduceTransparency} onChange={(v) => setAppearanceSettings({ ...appearanceSettings, reduceTransparency: v })} />
              </SectionCard>
            </motion.div>
          )}

          {activeTab === "playback" && (
            <motion.div key="playback" variants={tabVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }} className="space-y-6">
              <SectionCard title="Playback Settings" icon={Play}>
                <div className="space-y-3">
                  <label className="text-xs text-white/40 block">Default video quality</label>
                  <PillNav options={[{ value: "auto", label: "Auto" }, { value: "4k", label: "4K" }, { value: "1080p", label: "1080p" }, { value: "720p", label: "720p" }]} value={playbackSettings.defaultQuality} onChange={(v) => setPlaybackSettings({ ...playbackSettings, defaultQuality: v })} />
                </div>
                <Divider />
                <Toggle label="Autoplay next episode" description="Automatically play next episode" enabled={playbackSettings.autoplayNext} onChange={(v) => setPlaybackSettings({ ...playbackSettings, autoplayNext: v })} />
                <Divider />
                <Toggle label="Autoplay trailers" description="Auto-play trailers when hovering" enabled={playbackSettings.autoplayPreviews} onChange={(v) => setPlaybackSettings({ ...playbackSettings, autoplayPreviews: v })} />
                <Divider />
                <Toggle label="Default subtitles" description="Always show subtitles when available" enabled={playbackSettings.defaultSubtitle} onChange={(v) => setPlaybackSettings({ ...playbackSettings, defaultSubtitle: v })} />
                <Divider />
                <Toggle label="Remember position" description="Resume from where you left off" enabled={playbackSettings.rememberPosition} onChange={(v) => setPlaybackSettings({ ...playbackSettings, rememberPosition: v })} />
              </SectionCard>
            </motion.div>
          )}

          {activeTab === "accessibility" && (
            <motion.div key="accessibility" variants={tabVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }} className="space-y-6">
              <SectionCard title="Accessibility" icon={Accessibility}>
                <Toggle label="Captions / Subtitles" description="Display captions when available" enabled={accessibilitySettings.captions} onChange={(v) => setAccessibilitySettings({ ...accessibilitySettings, captions: v })} />
                <Divider />
                <div className="space-y-3">
                  <label className="text-xs text-white/40 block">Caption size</label>
                  <PillNav options={CAPTION_SIZES} value={accessibilitySettings.captionSize} onChange={(v) => setAccessibilitySettings({ ...accessibilitySettings, captionSize: v })} />
                </div>
                <Divider />
                <div className="space-y-2">
                  <label className="text-xs text-white/40 block">Caption opacity: {accessibilitySettings.captionOpacity}%</label>
                  <input type="range" min={0} max={100} value={accessibilitySettings.captionOpacity} onChange={(e) => setAccessibilitySettings({ ...accessibilitySettings, captionOpacity: Number(e.target.value) })} className="w-full h-2 appearance-none bg-transparent cursor-pointer accent-[#6C5CE7]" />
                </div>
                <Divider />
                <Toggle label="High contrast mode" description="Increase contrast for visibility" enabled={accessibilitySettings.highContrast} onChange={(v) => setAccessibilitySettings({ ...accessibilitySettings, highContrast: v })} />
                <Divider />
                <Toggle label="Screen reader optimization" description="Optimize for screen readers" enabled={accessibilitySettings.screenReader} onChange={(v) => setAccessibilitySettings({ ...accessibilitySettings, screenReader: v })} />
                <Divider />
                <div>
                  <label className="text-xs text-white/40 mb-2 block">Keyboard shortcuts</label>
                  <div className="bg-white/[0.03] rounded-xl p-4 space-y-2 text-sm">
                    {[
                      { keys: "Space", action: "Play / Pause" }, { keys: "F", action: "Fullscreen" },
                      { keys: "M", action: "Mute / Unmute" }, { keys: "← →", action: "Seek back/forward" },
                      { keys: "↑ ↓", action: "Volume" }, { keys: "C", action: "Toggle captions" },
                      { keys: "Esc", action: "Exit fullscreen" },
                    ].map((s) => (
                      <div key={s.keys} className="flex items-center justify-between">
                        <span className="text-white/50">{s.action}</span>
                        <kbd className="px-2 py-0.5 bg-white/10 rounded text-xs text-white/70 font-mono">{s.keys}</kbd>
                      </div>
                    ))}
                  </div>
                </div>
              </SectionCard>
            </motion.div>
          )}

          {activeTab === "account" && (
            <motion.div key="account" variants={tabVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }} className="space-y-6">
              <SectionCard title="Account Overview" icon={Shield}>
                <div className="flex items-center justify-between">
                  <div><p className="text-sm text-white/40">Account type</p><p className="text-lg font-semibold text-white/90">Free</p></div>
                  <button className="btn-accent px-6 py-2.5 rounded-xl text-sm">Upgrade to Premium</button>
                </div>
                <Divider />
                <div className="flex items-center justify-between">
                  <div><p className="text-sm text-white/40">Member since</p><p className="font-medium text-white/80">{user?.createdAt ? formatDate(user.createdAt) : "N/A"}</p></div>
                </div>
                <Divider />
                <div className="flex items-center justify-between">
                  <div><p className="text-sm text-white/40">Email verification</p><p className="font-medium text-white/80 flex items-center gap-2 mt-1">{user?.email}{user?.emailVerified ? (<span className="badge badge-accent flex items-center gap-1"><Check className="w-3 h-3" /> Verified</span>) : (<span className="badge flex items-center gap-1 bg-amber-500/10 text-amber-400 border-amber-500/30"><X className="w-3 h-3" /> Unverified</span>)}</p></div>
                  {!user?.emailVerified && <button className="btn-primary px-4 py-2 rounded-xl text-xs">Verify now</button>}
                </div>
              </SectionCard>

              <SectionCard title="Change Password" icon={Lock}>
                <form onSubmit={handlePasswordChange} className="space-y-4">
                  <div className="relative">
                    <label className="text-xs text-white/40 mb-1.5 block">Current password</label>
                    <div className="relative">
                      <input type={showPassword ? "text" : "password"} value={passwordForm.currentPassword} onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })} className="input-glass w-full pr-10" placeholder="Enter current password" required />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white">{showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>
                    </div>
                  </div>
                  <div className="relative">
                    <label className="text-xs text-white/40 mb-1.5 block">New password</label>
                    <div className="relative">
                      <input type={showNewPassword ? "text" : "password"} value={passwordForm.newPassword} onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} className="input-glass w-full pr-10" placeholder="Enter new password" required />
                      <button type="button" onClick={() => setShowNewPassword(!showNewPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white">{showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>
                    </div>
                  </div>
                  <div className="relative">
                    <label className="text-xs text-white/40 mb-1.5 block">Confirm new password</label>
                    <div className="relative">
                      <input type={showConfirmPassword ? "text" : "password"} value={passwordForm.confirmPassword} onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })} className="input-glass w-full pr-10" placeholder="Confirm new password" required />
                      <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white">{showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>
                    </div>
                  </div>
                  <button type="submit" disabled={changePasswordMutation.isPending} className="btn-primary px-8 py-3 rounded-xl text-sm">
                    {changePasswordMutation.isPending ? "Changing..." : "Update Password"}
                  </button>
                </form>
              </SectionCard>

              <SectionCard title="Danger Zone" icon={AlertTriangle}>
                <p className="text-sm text-red-400/80">Once you delete your account, there is no going back. This action is irreversible.</p>
                <button onClick={() => setShowDeleteConfirm(true)} className="px-6 py-3 rounded-xl text-sm font-medium bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/30 transition-all flex items-center gap-2">
                  <Trash2 className="w-4 h-4" /> Delete my account
                </button>
              </SectionCard>
            </motion.div>
          )}

          {activeTab === "subscription" && (
            <motion.div key="subscription" variants={tabVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }} className="space-y-6">
              <SectionCard title="Current Plan" icon={CreditCard}>
                <div className="flex items-center justify-between">
                  <div><p className="text-sm text-white/40">Plan</p><p className="text-lg font-semibold text-white/90">Free</p></div>
                  <Link href="/subscription" className="btn-accent px-6 py-2.5 rounded-xl text-sm">Upgrade</Link>
                </div>
                <Divider />
                <div className="flex items-center justify-between">
                  <div><p className="text-sm text-white/40">Payment method</p><p className="font-medium text-white/80">None (Free plan)</p></div>
                </div>
                <Divider />
                <div className="flex items-center justify-between">
                  <div><p className="text-sm text-white/40">Billing history</p></div>
                  <button className="btn-secondary px-4 py-2 rounded-xl text-xs">View history</button>
                </div>
              </SectionCard>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {showDeleteConfirm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} transition={{ duration: 0.2 }} className="glass-strong rounded-2xl p-6 max-w-md w-full">
              <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4"><AlertTriangle className="w-6 h-6 text-red-400" /></div>
              <h3 className="text-lg font-semibold text-center text-white/90 mb-2">Delete Account</h3>
              <p className="text-sm text-white/40 text-center mb-6">This action cannot be undone. All your data will be permanently removed.</p>
              <div className="flex gap-3">
                <button onClick={() => setShowDeleteConfirm(false)} className="btn-secondary flex-1 py-3 rounded-xl text-sm">Cancel</button>
                <button onClick={handleDeleteAccount} disabled={deleteAccountMutation.isPending} className="flex-1 py-3 rounded-xl text-sm font-medium bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/30 transition-all flex items-center justify-center gap-2">
                  {deleteAccountMutation.isPending ? (<span className="w-4 h-4 border-2 border-red-400/30 border-t-red-400 rounded-full animate-spin" />) : (<Trash2 className="w-4 h-4" />)}
                  Delete Account
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
