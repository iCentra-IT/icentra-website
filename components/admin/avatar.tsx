const PALETTE = [
  "bg-[#EAF3FB] text-[#0066FF]",
  "bg-[#F3E8FF] text-[#7C3AED]",
  "bg-[#DCFCE7] text-[#15803D]",
  "bg-[#FEF3C7] text-[#92400E]",
  "bg-[#FCE7F3] text-[#BE185D]",
  "bg-[#E0E7FF] text-[#3730A3]",
];

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i++) hash = (hash << 5) - hash + value.charCodeAt(i);
  return Math.abs(hash);
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/** Deterministic initials avatar — same name always gets the same color. */
export function Avatar({ name, className = "w-10 h-10 text-sm" }: { name: string; className?: string }) {
  const color = PALETTE[hashString(name) % PALETTE.length];
  return (
    <span className={`rounded-full flex items-center justify-center font-bold shrink-0 ${color} ${className}`}>
      {initials(name)}
    </span>
  );
}
