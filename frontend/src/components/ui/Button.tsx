"use client";

import { forwardRef, type ButtonHTMLAttributes, type ElementType } from "react";
import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { Slot } from "@radix-ui/react-slot";

const buttonVariants = cva(
  "relative inline-flex items-center justify-center font-semibold rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 select-none",
  {
    variants: {
      variant: {
        primary:
          "bg-gradient-to-br from-primary to-primary-dark text-white shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 hover:from-primary-light hover:to-primary active:scale-[0.97] before:absolute before:inset-0 before:rounded-full before:bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.1),transparent)] before:translate-x-[-100%] hover:before:translate-x-[100%] before:transition-transform before:duration-500 overflow-hidden",
        secondary:
          "bg-white/10 backdrop-blur-md text-white border border-white/10 hover:bg-white/20 hover:border-white/20 active:scale-[0.97]",
        accent:
          "bg-gradient-to-br from-accent to-accent-dark text-white shadow-lg shadow-accent/20 hover:shadow-xl hover:shadow-accent/30 hover:from-accent-light hover:to-accent active:scale-[0.97]",
        ghost:
          "text-white/70 hover:text-white hover:bg-white/5 active:bg-white/10",
        outline:
          "border border-white/20 text-white/80 hover:bg-white/5 hover:border-white/30 active:scale-[0.97]",
        danger:
          "bg-gradient-to-br from-error to-red-700 text-white shadow-lg shadow-error/20 hover:shadow-xl hover:shadow-error/30 hover:brightness-110 active:scale-[0.97]",
        premium:
          "bg-gradient-to-br from-neon-violet via-primary to-neon-cyan text-white shadow-lg shadow-primary/30 hover:shadow-xl hover:shadow-primary/40 active:scale-[0.97] before:absolute before:inset-0 before:rounded-full before:bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.15),transparent)] before:translate-x-[-100%] hover:before:translate-x-[100%] before:transition-transform before:duration-700 overflow-hidden animate-glow",
      },
      size: {
        sm: "h-8 px-4 text-xs gap-1.5",
        md: "h-10 px-6 text-sm gap-2",
        lg: "h-12 px-8 text-base gap-2.5",
        xl: "h-14 px-10 text-lg gap-3",
        icon: "h-10 w-10 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  isLoading?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      isLoading = false,
      fullWidth = false,
      leftIcon,
      rightIcon,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : "button";

    return (
      <Comp
        ref={ref}
        className={cn(
          buttonVariants({ variant, size, className }),
          fullWidth && "w-full",
          size === "icon" && (leftIcon || rightIcon) && "h-auto w-auto px-3 py-3"
        )}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <>
            {leftIcon && <span className="shrink-0">{leftIcon}</span>}
            {children}
            {rightIcon && <span className="shrink-0">{rightIcon}</span>}
          </>
        )}
      </Comp>
    );
  }
);

Button.displayName = "Button";

export { Button, buttonVariants };
export default Button;
