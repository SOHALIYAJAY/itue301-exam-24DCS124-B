import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ label = 'Loading...', fullScreen = false }) {
  const content = (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-3 py-10 text-[#A5A9AC]"
    >
      <Loader2 className="h-7 w-7 animate-spin text-[#E6A23C]" />
      {label && <span className="text-sm font-medium">{label}</span>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#111315]">
        {content}
      </div>
    );
  }

  return content;
}
