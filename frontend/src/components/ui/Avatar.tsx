"use client";

import React, { forwardRef } from "react";
import { cn } from "@/lib/utils";
import * as AvatarPrimitive from "@radix-ui/react-avatar";
import { cva, type VariantProps } from "class-variance-authority";

const avatarVariants = cva(
  "relative flex shrink-0 overflow-hidden rounded-full",
  {
    variants: {
      size: {
        sm: "h-8 w-8",
        md: "h-10 w-10",
        lg: "h-12 w-12",
        xl: "h-16 w-16",
        "2xl": "h-24 w-24",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

const ringVariants = cva("", {
  variants: {
    ring: {
      none: "",
      primary: "ring-2 ring-primary/50",
      accent: "ring-2 ring-accent/50",
      premium: "ring-2 ring-neon-violet/50",
    },
  },
  defaultVariants: {
    ring: "none",
  },
});

interface AvatarProps
  extends AvatarPrimitive.AvatarImageProps,
    VariantProps<typeof avatarVariants>,
    VariantProps<typeof ringVariants> {
  fallback?: string;
  status?: "online" | "offline" | "away";
  src?: string;
}

export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(
  (
    {
      className,
      size,
      ring = "none",
      fallback,
      status,
      src,
      alt,
      ...props
    },
    ref
  ) => {
    return (
      <span className="relative inline-flex shrink-0">
        <AvatarPrimitive.Root
          ref={ref}
          className={cn(
            avatarVariants({ size }),
            ringVariants({ ring }),
            className
          )}
        >
          <AvatarPrimitive.Image
            src={src}
            alt={alt}
            className="h-full w-full rounded-full object-cover"
            {...props}
          />
          <AvatarPrimitive.Fallback
            className={cn(
              "flex h-full w-full items-center justify-center rounded-full bg-white/10 text-white/60 font-medium",
              size === "sm" && "text-xs",
              size === "md" && "text-sm",
              size === "lg" && "text-base",
              size === "xl" && "text-xl",
              size === "2xl" && "text-3xl"
            )}
          >
            {fallback || "?"}
          </AvatarPrimitive.Fallback>
        </AvatarPrimitive.Root>
        {status && (
          <span
            className={cn(
              "absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full ring-2 ring-background",
              status === "online" && "bg-success",
              status === "offline" && "bg-white/20",
              status === "away" && "bg-warning"
            )}
          />
        )}
      </span>
    );
  }
);

Avatar.displayName = "Avatar";

interface AvatarGroupProps {
  children: React.ReactNode;
  className?: string;
  max?: number;
}

export function AvatarGroup({
  children,
  className,
  max = 4,
}: AvatarGroupProps) {
  const childrenArray = React.Children.toArray(children);
  const visible = childrenArray.slice(0, max);
  const remaining = childrenArray.length - max;

  return (
    <div className={cn("flex -space-x-2", className)}>
      {visible.map((child, i) => (
        <span key={i} className="ring-2 ring-background rounded-full">
          {child}
        </span>
      ))}
      {remaining > 0 && (
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-xs font-medium text-white/60 ring-2 ring-background">
          +{remaining}
        </span>
      )}
    </div>
  );
}

export default Avatar;
