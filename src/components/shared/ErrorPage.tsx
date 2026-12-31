import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface ErrorPageProps {
  code: string;
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  description: string;
  actions: React.ReactNode;
}

// Shared shell for the 404 / 403 / 500 / offline states. Deliberately
// minimal — a faint oversized status code, one icon, and caller-supplied
// actions (which differ by auth state and by which failure this is).
export function ErrorPage({ code, icon: Icon, eyebrow, title, description, actions }: ErrorPageProps) {
  // Plain utilities in the Midnight palette: the error boundary can render this before any page stylesheet.
  return (
    <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-[#101d30] px-4 py-20 text-[#edf5ff] sm:px-6">
      <div className="mx-auto flex max-w-md flex-col items-center gap-5 text-center">
        <Icon className="h-7 w-7 text-[#75cfff]" aria-hidden="true" />
        <div className="space-y-3">
          <p className="text-sm text-[#a9bdd6]">{eyebrow} ({code})</p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
          <p className="text-base leading-relaxed text-[#becde0]">{description}</p>
        </div>
        <div className="flex flex-col gap-3 pt-2 sm:flex-row">{actions}</div>
      </div>
    </main>
  );
}
