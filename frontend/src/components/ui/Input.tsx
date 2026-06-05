"use client";

import { forwardRef, useState, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { Eye, EyeOff, X, Search as SearchIcon } from "lucide-react";

const inputVariants = cva(
  "flex w-full rounded-xl border text-sm transition-all duration-200 placeholder:text-white/30 outline-none disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-white/5 border-white/10 text-white focus:border-primary/50 focus:shadow-[0_0_0_3px_rgba(108,92,231,0.1)]",
        glass:
          "input-glass",
        premium:
          "bg-white/5 border-primary/30 text-white focus:border-primary/50 focus:shadow-[0_0_0_3px_rgba(108,92,231,0.15)] shadow-sm shadow-primary/10",
        search:
          "bg-white/5 border-white/10 text-white rounded-full pl-10 pr-4 focus:border-primary/50 focus:shadow-[0_0_0_3px_rgba(108,92,231,0.1)]",
      },
      inputSize: {
        sm: "h-9 px-3 text-xs",
        md: "h-11 px-4 text-sm",
        lg: "h-13 px-5 text-base",
      },
      error: {
        true: "border-error/50 focus:border-error focus:shadow-[0_0_0_3px_rgba(239,68,68,0.1)]",
      },
    },
    defaultVariants: {
      variant: "default",
      inputSize: "md",
    },
  }
);

interface InputProps
  extends InputHTMLAttributes<HTMLInputElement>,
    VariantProps<typeof inputVariants> {
  label?: string;
  helperText?: string;
  errorMessage?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  clearable?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      variant,
      inputSize,
      error,
      label,
      helperText,
      errorMessage,
      leftIcon,
      rightIcon,
      clearable = false,
      type,
      value,
      onChange,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const [hasValue, setHasValue] = useState(!!value);

    const isPassword = type === "password";
    const inputType = isPassword ? (showPassword ? "text" : "password") : type;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setHasValue(!!e.target.value);
      onChange?.(e);
    };

    const handleClear = () => {
      const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        "value"
      )?.set;
      nativeInputValueSetter?.call(ref as any, "");
      const ev = new Event("input", { bubbles: true });
      (ref as any)?.current?.dispatchEvent(ev);
      setHasValue(false);
    };

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label className="block text-sm font-medium text-white/70">
            {label}
          </label>
        )}
        <div className="relative">
          {leftIcon && !(variant === "search") && (
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-white/40">
              {leftIcon}
            </div>
          )}
          {variant === "search" && (
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-white/40">
              <SearchIcon className="h-4 w-4" />
            </div>
          )}
          <input
            ref={ref}
            type={inputType}
            value={value}
            onChange={handleChange}
            className={cn(
              inputVariants({ variant, inputSize, error }),
              leftIcon && !(variant === "search") && "pl-10",
              (rightIcon || (isPassword && !rightIcon) || (clearable && hasValue && !rightIcon)) && "pr-10",
              (isPassword && rightIcon) && "pr-16",
              className
            )}
            {...props}
          />
          <div className="absolute inset-y-0 right-0 flex items-center gap-1 pr-3">
            {clearable && hasValue && !isPassword && (
              <button
                type="button"
                onClick={handleClear}
                className="flex h-5 w-5 items-center justify-center rounded-full text-white/30 hover:text-white/60 transition-colors"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            {isPassword && (
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="flex h-5 w-5 items-center justify-center text-white/30 hover:text-white/60 transition-colors"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            )}
            {rightIcon && !isPassword && (
              <span className="text-white/40">{rightIcon}</span>
            )}
          </div>
        </div>
        {errorMessage && error && (
          <p className="text-xs text-error">{errorMessage}</p>
        )}
        {helperText && !errorMessage && (
          <p className="text-xs text-white/40">{helperText}</p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
export default Input;
