"use client";

import {
  createContext,
  forwardRef,
  useContext,
  useId,
  type HTMLAttributes,
} from "react";
import { cn } from "@/lib/utils";
import { Slot } from "@radix-ui/react-slot";
import {
  useFormContext,
  type FieldValues,
  type FieldPath,
  type FieldError,
} from "react-hook-form";
import { Label } from "./Label";

interface FormFieldContextValue<TFieldValues extends FieldValues = FieldValues> {
  name: FieldPath<TFieldValues>;
}

const FormFieldContext = createContext<FormFieldContextValue>(
  {} as FormFieldContextValue
);

interface FormItemContextValue {
  id: string;
}

const FormItemContext = createContext<FormItemContextValue>(
  {} as FormItemContextValue
);

interface FormFieldProps<TFieldValues extends FieldValues = FieldValues> {
  name: FieldPath<TFieldValues>;
  children: React.ReactNode;
}

export function FormField<TFieldValues extends FieldValues = FieldValues>({
  name,
  children,
}: FormFieldProps<TFieldValues>) {
  return (
    <FormFieldContext.Provider value={{ name } as FormFieldContextValue}>
      {children}
    </FormFieldContext.Provider>
  );
}

export function FormItem({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  const id = useId();

  return (
    <FormItemContext.Provider value={{ id }}>
      <div className={cn("space-y-2", className)} {...props}>
        {children}
      </div>
    </FormItemContext.Provider>
  );
}

interface FormLabelProps extends HTMLAttributes<HTMLLabelElement> {
  className?: string;
}

export function FormLabel({ className, children, ...props }: FormLabelProps) {
  const { name } = useContext(FormFieldContext);
  const { id } = useContext(FormItemContext);

  return (
    <Label
      htmlFor={id}
      className={cn(className)}
      {...props}
    >
      {children}
    </Label>
  );
}

interface FormControlProps extends HTMLAttributes<HTMLElement> {
  children: React.ReactNode;
}

export function FormControl({ children, ...props }: FormControlProps) {
  const { name } = useContext(FormFieldContext);
  const { id } = useContext(FormItemContext);
  const { getFieldState, formState } = useFormContext();
  const fieldState = getFieldState(name, formState);

  return (
    <Slot
      id={id}
      aria-invalid={!!fieldState.error}
      aria-describedby={
        fieldState.error ? `${id}-message` : `${id}-description`
      }
      {...props}
    >
      {children}
    </Slot>
  );
}

interface FormDescriptionProps extends HTMLAttributes<HTMLParagraphElement> {
  className?: string;
}

export function FormDescription({
  className,
  children,
  ...props
}: FormDescriptionProps) {
  const { id } = useContext(FormItemContext);

  return (
    <p
      id={`${id}-description`}
      className={cn("text-xs text-white/40", className)}
      {...props}
    >
      {children}
    </p>
  );
}

interface FormMessageProps extends HTMLAttributes<HTMLParagraphElement> {
  className?: string;
  children?: React.ReactNode;
}

export function FormMessage({
  className,
  children,
  ...props
}: FormMessageProps) {
  const { name } = useContext(FormFieldContext);
  const { id } = useContext(FormItemContext);
  const { getFieldState, formState } = useFormContext();
  const error = getFieldState(name, formState).error as FieldError | undefined;

  const body = error ? String(error?.message) : children;

  if (!body) return null;

  return (
    <p
      id={`${id}-message`}
      className={cn("text-xs font-medium text-error", className)}
      {...props}
    >
      {body}
    </p>
  );
}
