"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { Sparkles, ArrowUp, Mic, Bot, User, Star, RefreshCw } from "lucide-react";
import { discoverApi } from "@/services/endpoints";
import { getImageUrl, getYear, cn } from "@/lib/utils";
import type { MediaItem } from "@/types/api";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  items?: MediaItem[];
}

const suggestions = [
  "What should I watch tonight?",
  "Show me mind-blowing sci-fi after 2015",
  "I want a comedy under 90 minutes",
  "Suggest a weekend binge",
  "What's a good thriller?",
  "Hidden gems from 2024",
];

const followUpSuggestions = [
  "Show me more like this",
  "Anything with higher ratings?",
  "What's trending now?",
  "Suggest something similar",
];

const genreMap: Record<string, string> = {
  "sci-fi": "878", comedy: "35", thriller: "53", horror: "27",
  action: "28", drama: "18", romance: "10749", animation: "16",
  documentary: "99", mystery: "9648", fantasy: "14", adventure: "12",
  war: "10752", western: "37",
};

function generateId() { return Math.random().toString(36).substring(2, 11); }

function buildParams(text: string) {
  const params: Record<string, string> = { sort_by: "popularity.desc", page: "1" };
  const lower = text.toLowerCase();
  for (const [kw, id] of Object.entries(genreMap)) {
    if (lower.includes(kw)) { params.with_genres = id; break; }
  }
  const yearMatch = lower.match(/(?:after|from|since)\s*(\d{4})/);
  if (yearMatch) params["release_date.gte"] = `${yearMatch[1]}-01-01`;
  const underMatch = lower.match(/(?:under|less than)\s*(\d+)\s*min/);
  if (underMatch) params["with_runtime.lte"] = underMatch[1];
  if (lower.includes("hidden") && lower.includes("gem")) { params.vote_count_gte = "50"; params.sort_by = "vote_average.desc"; }
  if (lower.includes("top rated") || lower.includes("best")) { params.sort_by = "vote_average.desc"; params["vote_count.gte"] = "200"; }
  return params;
}

async function fetchResults(text: string) {
  const isTv = /binge|series|show|tv/.test(text.toLowerCase());
  const params = buildParams(text);
  const endpoint = isTv ? discoverApi.tv : discoverApi.movies;
  try {
    const res = await endpoint(params);
    const data = res.data.data as any;
    return (data.results || []).slice(0, 8) as MediaItem[];
  } catch { return []; }
}

function buildResponse(items: MediaItem[], text: string) {
  if (items.length === 0) return "Sorry, I couldn't find anything matching that.";
  const lower = text.toLowerCase();
  let prefix = "Here are some ";
  if (lower.includes("hidden")) prefix += "hidden gems ";
  else if (lower.includes("binge")) prefix += "binge-worthy shows ";
  else if (lower.includes("trending")) prefix += "trending ";
  else if (lower.includes("best")) prefix += "top-rated ";
  else prefix += "great ";
  const genre = Object.keys(genreMap).find((k) => lower.includes(k));
  if (genre) prefix += genre.charAt(0).toUpperCase() + genre.slice(1) + " ";
  prefix += "recommendations for you:";
  return prefix;
}

export default function AiAssistantPage() {
  const [messages, setMessages] = useState<Message[]>([{
    id: "welcome", role: "assistant",
    content: "Hi! I'm your AI movie curator. Ask me for personalized recommendations, hidden gems, or what to watch tonight!",
  }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading]);

  async function handleSend(text?: string) {
    const content = (text || input).trim();
    if (!content || loading) return;
    setInput("");
    setLoading(true);
    const userMsg: Message = { id: generateId(), role: "user", content };
    setMessages((prev) => [...prev, userMsg]);
    const items = await fetchResults(content);
    const response = buildResponse(items, content);
    setMessages((prev) => [...prev, { id: generateId(), role: "assistant", content: response, items }]);
    setLoading(false);
  }

  const handleRefresh = () => {
    if (messages.length <= 1) return;
    const lastUserMsg = [...messages].reverse().find((m) => m.role === "user");
    if (lastUserMsg) handleSend(lastUserMsg.content);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] max-w-3xl mx-auto px-4">
      <div className="flex items-center justify-between py-4 border-b border-white/5">
        <div className="flex items-center gap-3">
          <Sparkles className="w-6 h-6 text-primary-light" />
          <h1 className="text-2xl font-bold"><span className="text-gradient">AI Assistant</span></h1>
        </div>
        {messages.length > 1 && (
          <button onClick={handleRefresh} className="btn-secondary p-2 rounded-xl text-xs flex items-center gap-1" disabled={loading}>
            <RefreshCw className={cn("w-4 h-4", loading && "animate-spin")} /> Refresh
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-hide py-4 space-y-4">
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div className={`max-w-[85%] ${msg.role === "assistant" ? "flex items-start gap-2" : ""}`}>
                {msg.role === "assistant" && (
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0 mt-1">
                    <Bot className="w-4 h-4 text-primary-light" />
                  </div>
                )}
                <div>
                  <div className={msg.role === "user" ? "chat-bubble-user" : "chat-bubble-assistant"}>
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                  </div>
                  {msg.items && msg.items.length > 0 && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {msg.items.map((item, i) => (
                        <Link
                          key={`${item.id}-${i}`}
                          href={`/${item.mediaType === "tv" ? "tv" : "movie"}/${item.id}`}
                          className="glass rounded-xl overflow-hidden group hover:ring-1 hover:ring-primary/30 transition-all"
                        >
                          <div className="aspect-[2/3] bg-surface relative overflow-hidden">
                            {item.posterPath ? (
                              <Image src={getImageUrl(item.posterPath, "w185")} alt="" fill sizes="185px" unoptimized className="object-cover group-hover:scale-105 transition-transform duration-300" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-white/20 text-xs">No Image</div>
                            )}
                            <div className="absolute top-1.5 right-1.5">
                              <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-black/60 backdrop-blur-sm rounded text-accent flex items-center gap-0.5">
                                <Star className="w-2.5 h-2.5 fill-accent" />{(item.voteAverage || 0).toFixed(1)}
                              </span>
                            </div>
                          </div>
                          <div className="p-2">
                            <p className="text-xs font-medium truncate text-white/90 group-hover:text-primary transition-colors">{item.title || item.name}</p>
                            {item.releaseDate && <p className="text-[10px] text-white/40 mt-0.5">{getYear(item.releaseDate)}</p>}
                          </div>
                        </Link>
                      ))}
                    </motion.div>
                  )}
                  {msg.role === "assistant" && msg.items && msg.items.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {followUpSuggestions.map((s) => (
                        <button key={s} onClick={() => handleSend(s)} className="chip text-xs hover:bg-white/10 transition-colors">
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {msg.role === "user" && (
                  <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center shrink-0 mt-1">
                    <User className="w-4 h-4 text-accent" />
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {loading && (
          <div className="flex justify-start">
            <div className="flex items-start gap-2">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                <Bot className="w-4 h-4 text-primary-light" />
              </div>
              <div className="chat-bubble-assistant"><TypingDots /></div>
            </div>
          </div>
        )}

        {messages.length === 1 && !loading && (
          <div className="flex flex-wrap gap-2 mt-2 ml-10">
            {suggestions.map((s) => (
              <button key={s} onClick={() => { setInput(s); }} className="chip text-xs hover:bg-white/10 transition-colors">
                {s}
              </button>
            ))}
          </div>
        )}

        {messages.length === 1 && !loading && (
          <div className="mt-8 glass rounded-2xl p-6">
            <h3 className="text-sm font-semibold text-white/60 mb-3">Example prompts</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                "Mind-blowing sci-fi after 2015",
                "Weekend binge recommendations",
                "Movies like Interstellar",
                "Something emotional and deep",
                "Best action movies of all time",
                "Underrated comedies from 2023",
              ].map((prompt) => (
                <button key={prompt} onClick={() => handleSend(prompt)} className="glass rounded-xl p-3 text-left text-sm text-white/60 hover:text-white hover:bg-white/5 transition-all">
                  &ldquo;{prompt}&rdquo;
                </button>
              ))}
            </div>
          </div>
        )}

        <div ref={endRef} />
      </div>

      <div className="sticky bottom-0 pb-4 pt-2 bg-background">
        <div className="flex items-center gap-2">
          <div className="flex-1 relative">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), handleSend())}
              placeholder="Ask for a recommendation..."
              className="input-glass w-full pr-12"
              disabled={loading}
            />
            <Mic className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
          </div>
          <button onClick={() => handleSend()} disabled={!input.trim() || loading} className="btn-primary w-10 h-10 p-0 flex items-center justify-center disabled:opacity-30">
            <ArrowUp className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

function TypingDots() {
  return (
    <div className="flex items-center gap-1.5 px-2 py-1">
      {[0, 150, 300].map((d) => (
        <span key={d} className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: `${d}ms` }} />
      ))}
    </div>
  );
}
