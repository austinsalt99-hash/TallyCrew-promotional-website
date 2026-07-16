import { ReactNode } from "react";

interface SectionProps {
  id?: string;
  className?: string;
  children: ReactNode;
}

export function Section({ id, className = "", children }: SectionProps) {
  return (
    <section
      id={id}
      className={`relative bg-paper bg-[linear-gradient(to_bottom,transparent_23px,#e4dcc9_24px)] bg-[length:100%_24px] ${className}`}
    >
      <div className="mx-auto max-w-5xl px-6 py-20">{children}</div>
    </section>
  );
}
