"use client";

import AppShell from "@/components/AppShell";

export default function GlassPage({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children?: React.ReactNode;
}) {
  return (
    <AppShell>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-white">{title}</h1>
        <p className="text-sm text-white/50 mt-1">{subtitle}</p>
      </div>
      {children || (
        <div className="rounded-3xl bg-white/[0.04] backdrop-blur-2xl border border-white/10 p-8 text-white/60 text-sm">
          Bu bölmə hazırlanır və test rejimində aktivdir.
        </div>
      )}
    </AppShell>
  );
}
