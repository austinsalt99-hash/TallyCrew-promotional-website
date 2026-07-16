import Link from "next/link";
import { ReactNode } from "react";

interface ButtonProps {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary";
}

export function Button({ href, children, variant = "primary" }: ButtonProps) {
  const base =
    "inline-flex items-center justify-center rounded-md px-6 py-3 font-body text-sm font-semibold transition-colors";
  const styles =
    variant === "primary"
      ? "bg-navy text-paper hover:bg-navy/90"
      : "bg-orange text-ink hover:bg-orange/90";

  return (
    <Link href={href} className={`${base} ${styles}`}>
      {children}
    </Link>
  );
}
