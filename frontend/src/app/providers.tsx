"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Toaster } from "react-hot-toast";
import { initEnvMode } from "@/lib/utils";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileNav } from "@/components/layout/MobileNav";
import { SearchOverlay } from "@/components/layout/SearchOverlay";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(

    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 5 * 60 * 1000,
            retry: 2,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  useEffect(() => { initEnvMode(); }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[200] focus:px-4 focus:py-2 focus:bg-primary focus:text-white focus:rounded-lg focus:outline-none"
      >
        Skip to main content
      </a>
      <Header />
      <SearchOverlay />
      <main id="main-content" className="min-h-screen pt-16 lg:pt-20 pb-16 lg:pb-0">
        {children}
      </main>
      <Footer />
      <MobileNav />
      <Toaster
        position="bottom-center"
        toastOptions={{
          className: "toast-glass",
          style: {
            background: "#1C1C24",
            color: "#fff",
            border: "1px solid rgba(255,255,255,0.05)",
            borderRadius: "12px",
          },
        }}
      />
    </QueryClientProvider>
  );
}
