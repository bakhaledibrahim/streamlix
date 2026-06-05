"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import {
  CreditCard, Crown, CheckCircle, XCircle, Sparkles, Star,
  Zap, Shield, Infinity, Tv, LogIn, TrendingUp, ChevronRight,
} from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";

interface Plan {
  id: string;
  name: string;
  price: number;
  period: "monthly" | "yearly";
  description: string;
  features: string[];
  highlighted: boolean;
  icon: React.ElementType;
  color: string;
}

const MONTHLY_PLANS: Plan[] = [
  {
    id: "basic-monthly", name: "Basic", price: 9.99, period: "monthly",
    description: "Good for starters",
    features: ["720p Streaming", "1 Screen", "Basic Recommendations", "Ad Supported"],
    highlighted: false, icon: Tv, color: "from-slate-500/20 to-slate-600/20",
  },
  {
    id: "standard-monthly", name: "Standard", price: 14.99, period: "monthly",
    description: "Perfect for most users",
    features: ["1080p Full HD", "2 Screens", "Smart Recommendations", "Ad-Free", "Watchlist"],
    highlighted: true, icon: Zap, color: "from-primary/20 to-accent/20",
  },
  {
    id: "premium-monthly", name: "Premium", price: 22.99, period: "monthly",
    description: "For the ultimate fan",
    features: ["4K Ultra HD + HDR", "4 Screens", "AI Recommendations", "Ad-Free", "Download Offline", "Early Access", "Exclusive Content"],
    highlighted: false, icon: Crown, color: "from-yellow-500/20 to-amber-600/20",
  },
];

const YEARLY_PLANS: Plan[] = [
  {
    id: "basic-yearly", name: "Basic", price: 99.99, period: "yearly",
    description: "Best value starter",
    features: ["720p Streaming", "1 Screen", "Basic Recommendations", "Ad Supported", "2 Months Free"],
    highlighted: false, icon: Tv, color: "from-slate-500/20 to-slate-600/20",
  },
  {
    id: "standard-yearly", name: "Standard", price: 149.99, period: "yearly",
    description: "Most popular plan",
    features: ["1080p Full HD", "2 Screens", "Smart Recommendations", "Ad-Free", "Watchlist", "2 Months Free"],
    highlighted: true, icon: Zap, color: "from-primary/20 to-accent/20",
  },
  {
    id: "premium-yearly", name: "Premium", price: 229.99, period: "yearly",
    description: "Everything included",
    features: ["4K Ultra HD + HDR", "4 Screens", "AI Recommendations", "Ad-Free", "Download Offline", "Early Access", "Exclusive Content", "2 Months Free"],
    highlighted: false, icon: Crown, color: "from-yellow-500/20 to-amber-600/20",
  },
];

function PricingCard({ plan, isYearly }: { plan: Plan; isYearly: boolean }) {
  return (
    <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}
      className={cn("relative rounded-2xl p-6 border transition-all duration-300",
        plan.highlighted
          ? "glass-strong border-primary/30 shadow-lg shadow-primary/5"
          : "glass border-white/5 hover:border-white/10"
      )}
    >
      {plan.highlighted && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-gradient-to-r from-primary to-accent text-xs font-semibold text-white flex items-center gap-1">
          <Sparkles className="w-3 h-3" /> Most Popular
        </div>
      )}
      <div className={cn("w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center mb-4", plan.color)}>
        <plan.icon className="w-6 h-6 text-white/80" />
      </div>
      <h3 className="text-lg font-bold mb-1">{plan.name}</h3>
      <p className="text-sm text-white/40 mb-4">{plan.description}</p>
      <div className="mb-4">
        <span className="text-3xl font-bold">${plan.price}</span>
        <span className="text-sm text-white/40 ml-1">/{isYearly ? "yr" : "mo"}</span>
      </div>
      <button
        onClick={() => toast.success(`${plan.name} plan selected!`)}
        className={cn("w-full py-2.5 rounded-xl text-sm font-medium transition-all",
          plan.highlighted
            ? "bg-gradient-to-r from-primary to-accent text-white hover:shadow-lg hover:shadow-primary/20"
            : "glass hover:bg-white/10 text-white/80"
        )}
      >
        {plan.id.includes("basic") ? "Get Started" : "Subscribe"}
      </button>
      <ul className="mt-4 space-y-2">
        {plan.features.map((feature) => (
          <li key={feature} className="text-xs text-white/50 flex items-start gap-2">
            <CheckCircle className="w-3.5 h-3.5 text-accent mt-0.5 flex-shrink-0" />
            {feature}
          </li>
        ))}
      </ul>
    </motion.div>
  );
}

export default function SubscriptionPage() {
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();
  const [isYearly, setIsYearly] = useState(false);

  const plans = isYearly ? YEARLY_PLANS : MONTHLY_PLANS;

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <Crown className="w-16 h-16 text-white/20 mb-4" />
        <h2 className="text-2xl font-bold mb-2">Sign in to subscribe</h2>
        <p className="text-white/40 mb-6">Unlock premium features</p>
        <button onClick={() => router.push("/auth/login")} className="btn-primary flex items-center gap-2">
          <LogIn className="w-4 h-4" /> Sign In
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 lg:px-8 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-3 mb-2">
            <CreditCard className="w-7 h-7 text-primary" />
            <h1 className="text-3xl font-bold">Choose Your Plan</h1>
          </div>
          <p className="text-white/40 max-w-lg mx-auto">Unlock the full Streamlix experience with a premium subscription</p>
        </div>

        <div className="flex items-center justify-center gap-3 mb-10">
          <span className={cn("text-sm transition-colors", !isYearly ? "text-white" : "text-white/40")}>Monthly</span>
          <button
            onClick={() => setIsYearly(!isYearly)}
            className={cn("relative w-14 h-7 rounded-full transition-colors", isYearly ? "bg-primary" : "bg-white/20")}
          >
            <div className={cn("absolute top-1 w-5 h-5 rounded-full bg-white transition-transform", isYearly ? "translate-x-8" : "translate-x-1")} />
          </button>
          <span className={cn("text-sm transition-colors", isYearly ? "text-white" : "text-white/40")}>
            Yearly <span className="text-accent text-xs">Save 17%</span>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-[1000px] mx-auto">
          {plans.map((plan, i) => (
            <motion.div key={plan.id} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
              <PricingCard plan={plan} isYearly={isYearly} />
            </motion.div>
          ))}
        </div>

        <div className="mt-10 glass rounded-2xl p-6 max-w-[800px] mx-auto">
          <h3 className="font-semibold mb-4 flex items-center gap-2"><Shield className="w-5 h-5 text-primary" /> All Plans Include</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { icon: Shield, text: "Secure payment processing" },
              { icon: Star, text: "Personalized recommendations" },
              { icon: TrendingUp, text: "Watch history and stats" },
              { icon: Infinity, text: "Unlimited streaming" },
            ].map((item) => (
              <div key={item.text} className="flex items-center gap-2 text-sm text-white/50">
                <item.icon className="w-4 h-4 text-accent flex-shrink-0" />
                {item.text}
              </div>
            ))}
          </div>
        </div>

        <div className="text-center mt-8">
          <p className="text-xs text-white/20">Cancel anytime. No hidden fees. Terms apply.</p>
        </div>
      </motion.div>
    </div>
  );
}
