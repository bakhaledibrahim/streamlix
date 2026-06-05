"use client";

import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useState,
  useCallback,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type KeyboardEvent,
} from "react";
import { cn } from "@/lib/utils";
import * as Dialog from "@radix-ui/react-dialog";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Command as CommandIcon } from "lucide-react";

interface CommandContextValue {
  search: string;
  setSearch: (value: string) => void;
  close: () => void;
}

const CommandContext = createContext<CommandContextValue>({
  search: "",
  setSearch: () => {},
  close: () => {},
});

const useCommand = () => useContext(CommandContext);

interface CommandProps {
  children: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function Command({ children, open, onOpenChange }: CommandProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [search, setSearch] = useState("");

  const isOpen = open !== undefined ? open : internalOpen;
  const handleOpenChange = onOpenChange || setInternalOpen;

  useEffect(() => {
    const handleKeyDown = (e: globalThis.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        handleOpenChange(!isOpen);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, handleOpenChange]);

  const close = useCallback(() => handleOpenChange(false), [handleOpenChange]);

  return (
    <Dialog.Root open={isOpen} onOpenChange={handleOpenChange}>
      <AnimatePresence>
        {isOpen && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
              />
            </Dialog.Overlay>
            <Dialog.Content asChild>
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -20 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="fixed left-1/2 top-[15%] z-50 w-full max-w-lg -translate-x-1/2"
              >
                <div className="glass-strong rounded-2xl overflow-hidden shadow-2xl shadow-black/50 border border-white/10">
                  <CommandContext.Provider value={{ search, setSearch, close }}>
                    {children}
                  </CommandContext.Provider>
                </div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}

interface CommandInputProps extends InputHTMLAttributes<HTMLInputElement> {
  placeholder?: string;
}

export const CommandInput = forwardRef<HTMLInputElement, CommandInputProps>(
  ({ className, placeholder = "Search...", ...props }, ref) => {
    const { search, setSearch } = useCommand();

    return (
      <div className="flex items-center gap-3 border-b border-white/5 px-4 py-3">
        <Search className="h-4 w-4 shrink-0 text-white/40" />
        <input
          ref={ref}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={placeholder}
          className={cn(
            "flex-1 bg-transparent text-sm text-white placeholder:text-white/30 outline-none",
            className
          )}
          {...props}
        />
        <kbd className="hidden sm:inline-flex items-center gap-0.5 rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] font-medium text-white/40">
          <CommandIcon className="h-3 w-3" />
          K
        </kbd>
      </div>
    );
  }
);

CommandInput.displayName = "CommandInput";

interface CommandListProps extends HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function CommandList({ className, children, ...props }: CommandListProps) {
  return (
    <div
      className={cn("max-h-[300px] overflow-y-auto p-2", className)}
      {...props}
    >
      {children}
    </div>
  );
}

interface CommandEmptyProps extends HTMLAttributes<HTMLDivElement> {}

export function CommandEmpty({ className, ...props }: CommandEmptyProps) {
  return (
    <div
      className={cn("py-8 text-center text-sm text-white/40", className)}
      {...props}
    >
      No results found.
    </div>
  );
}

interface CommandGroupProps extends HTMLAttributes<HTMLDivElement> {
  heading?: string;
}

export function CommandGroup({
  className,
  heading,
  children,
  ...props
}: CommandGroupProps) {
  return (
    <div className={cn("mb-2", className)} {...props}>
      {heading && (
        <div className="px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/30">
          {heading}
        </div>
      )}
      <div>{children}</div>
    </div>
  );
}

interface CommandItemProps extends HTMLAttributes<HTMLDivElement> {
  icon?: React.ReactNode;
  shortcut?: string;
  onSelect?: () => void;
}

export function CommandItem({
  className,
  icon,
  shortcut,
  onSelect,
  children,
  ...props
}: CommandItemProps) {
  const { close } = useCommand();

  const handleSelect = () => {
    onSelect?.();
    close();
  };

  return (
    <div
      role="option"
      tabIndex={0}
      onClick={handleSelect}
      onKeyDown={(e: KeyboardEvent) => {
        if (e.key === "Enter") handleSelect();
      }}
      className={cn(
        "flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2.5 text-sm text-white/70 transition-colors hover:bg-white/5 hover:text-white",
        className
      )}
      {...props}
    >
      {icon && <span className="flex h-5 w-5 items-center justify-center shrink-0 text-white/40">{icon}</span>}
      <span className="flex-1">{children}</span>
      {shortcut && <CommandShortcut>{shortcut}</CommandShortcut>}
    </div>
  );
}

export function CommandShortcut({
  className,
  children,
}: HTMLAttributes<HTMLSpanElement>) {
  return (
    <kbd
      className={cn(
        "rounded-md border border-white/5 bg-white/5 px-1.5 py-0.5 text-[10px] font-medium text-white/30",
        className
      )}
    >
      {children}
    </kbd>
  );
}

export function CommandSeparator({
  className,
}: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("my-1 h-px bg-white/5", className)} />;
}

export function CommandLoading({
  className,
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("space-y-2 p-4", className)}>
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="h-10 rounded-lg skeleton"
        />
      ))}
    </div>
  );
}
