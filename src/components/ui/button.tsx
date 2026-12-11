import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "dark" | "ghost" | "light";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-[background-color,color,box-shadow,transform] duration-200 active:translate-y-px disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, string> = {
  primary:
    "bg-violet text-white shadow-[0_8px_20px_-8px_rgb(101_88_245/0.7)] hover:bg-violet-700 hover:shadow-[0_10px_24px_-8px_rgb(79_67_217/0.75)]",
  secondary: "bg-white text-ink ring-1 ring-line-strong hover:ring-ink/30 hover:bg-white",
  dark: "bg-midnight text-white hover:bg-midnight-800",
  ghost: "text-ink hover:bg-ink/5",
  light: "bg-white text-midnight hover:bg-cloud",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-5 text-[0.9375rem]",
  lg: "h-13 px-7 text-base",
};

export function buttonStyles({
  variant = "primary",
  size = "md",
  className,
}: { variant?: Variant; size?: Size; className?: string } = {}) {
  return cn(base, variants[variant], sizes[size], className);
}

interface CommonProps {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
}

type ButtonLinkProps = CommonProps & Omit<ComponentProps<typeof Link>, "className">;
type NativeButtonProps = CommonProps & Omit<ComponentProps<"button">, "className">;

/** Link styled as a button. Use for navigation. */
export function ButtonLink({ variant, size, className, children, ...props }: ButtonLinkProps) {
  return (
    <Link className={buttonStyles({ variant, size, className })} {...props}>
      {children}
    </Link>
  );
}

/** Native button. Use for in-page actions. */
export function Button({ variant, size, className, children, type = "button", ...props }: NativeButtonProps) {
  return (
    <button type={type} className={buttonStyles({ variant, size, className })} {...props}>
      {children}
    </button>
  );
}
