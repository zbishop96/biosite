"use client";

type ModelCardProps = {
  title: string;
  content: string;
};

export function ModelCard({ title, content }: ModelCardProps) {
  return (
    <div className="flex h-64 w-sm flex-shrink-0 flex-col p-4 rounded-lg border border-white/10 bg-slate-800/70 text-white shadow-lg">
      <div className="text-xs uppercase tracking-wide text-white/70">
        {title}
      </div>
      <div className="text-base font-semibold leading-relaxed">{content}</div>
    </div>
  );
}
