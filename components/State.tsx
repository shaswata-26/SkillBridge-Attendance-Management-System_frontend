export function LoadingState({ text = "Loading..." }: { text?: string }) {
  return <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">{text}</div>;
}

export function EmptyState({ text }: { text: string }) {
  return <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">{text}</div>;
}

export function ErrorState({ text }: { text: string }) {
  return <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{text}</div>;
}
