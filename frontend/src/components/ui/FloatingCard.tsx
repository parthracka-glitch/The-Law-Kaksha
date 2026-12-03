import React from "react";

interface FloatingCardProps {
  children: React.ReactNode;
  className?: string;
}

export function FloatingCard({ children, className = "" }: FloatingCardProps) {
  return (
    <div
      className={`bg-white/95 backdrop-blur-md rounded-[28px] border border-white/80 shadow-[var(--lk-shadow-panel)] ${className}`}
    >
      {children}
    </div>
  );
}
