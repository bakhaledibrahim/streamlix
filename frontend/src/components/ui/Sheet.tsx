"use client";

import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import * as Dialog from "@radix-ui/react-dialog";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";

const sheetVariants = cva(
  "fixed z-50 flex flex-col bg-surface/95 backdrop-blur-2xl border-white/5 shadow-2xl",
  {
    variants: {
      side: {
        right: "inset-y-0 right-0 h-full w-full max-w-md border-l",
        left: "inset-y-0 left-0 h-full w-full max-w-md border-r",
        top: "inset-x-0 top-0 w-full max-h-[60vh] border-b",
        bottom: "inset-x-0 bottom-0 w-full max-h-[60vh] border-t",
      },
    },
    defaultVariants: {
      side: "right",
    },
  }
);

const slideAnimations = {
  right: { initial: { x: "100%" }, animate: { x: 0 }, exit: { x: "100%" } },
  left: { initial: { x: "-100%" }, animate: { x: 0 }, exit: { x: "-100%" } },
  top: { initial: { y: "-100%" }, animate: { y: 0 }, exit: { y: "-100%" } },
  bottom: { initial: { y: "100%" }, animate: { y: 0 }, exit: { y: "100%" } },
};

interface SheetProps extends VariantProps<typeof sheetVariants> {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}

export function Sheet({
  open,
  onOpenChange,
  side = "right",
  children,
}: SheetProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
              />
            </Dialog.Overlay>
            <Dialog.Content asChild>
              <motion.div
                initial={slideAnimations[side!].initial}
                animate={slideAnimations[side!].animate}
                exit={slideAnimations[side!].exit}
                transition={{ type: "spring", damping: 30, stiffness: 300 }}
                className={cn(sheetVariants({ side }))}
              >
                {children}
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}

export function SheetHeader({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex items-center justify-between border-b border-white/5 px-6 py-4",
        className
      )}
      {...props}
    >
      <div className="flex-1">{children}</div>
      <Dialog.Close asChild>
        <button className="flex h-8 w-8 items-center justify-center rounded-full text-white/40 transition-colors hover:bg-white/10 hover:text-white">
          <X className="h-4 w-4" />
        </button>
      </Dialog.Close>
    </div>
  );
}

export function SheetTitle({
  className,
  ...props
}: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <Dialog.Title
      className={cn("text-lg font-semibold text-white", className)}
      {...props}
    />
  );
}

SheetTitle.displayName = "DialogTitle";

export function SheetDescription({
  className,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <Dialog.Description
      className={cn("text-sm text-white/50", className)}
      {...props}
    />
  );
}

export function SheetContent({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("flex-1 overflow-y-auto px-6 py-4", className)}
      {...props}
    >
      {children}
    </div>
  );
}

export function SheetFooter({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex items-center justify-end gap-3 border-t border-white/5 px-6 py-4",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
