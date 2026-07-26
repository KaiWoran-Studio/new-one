export function formatCompactNumber(value: number): string {
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(
    value
  );
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

export function formatDate(iso: string | null): string {
  if (!iso) return "N/A";
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatDuration(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export function performanceBadgeClasses(level: string): string {
  switch (level) {
    case "Breakout Viral":
      return "bg-accent text-white";
    case "Viral":
      return "bg-accent/15 text-accent";
    case "Above Average":
      return "bg-accent2/15 text-accent2";
    case "Average":
      return "bg-ink/10 text-ink/60";
    default:
      return "bg-ink/5 text-ink/40";
  }
}

export function trendBadgeClasses(trend: string): string {
  switch (trend) {
    case "Growing":
      return "bg-accent2/15 text-accent2";
    case "Declining":
      return "bg-accent/15 text-accent";
    default:
      return "bg-ink/10 text-ink/60";
  }
}

export function confidenceBadgeClasses(confidence: string): string {
  switch (confidence) {
    case "High":
      return "bg-accent2/15 text-accent2";
    case "Medium":
      return "bg-ink/10 text-ink/60";
    default:
      return "bg-ink/5 text-ink/40";
  }
}
