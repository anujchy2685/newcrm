// Relative timestamp formatter

export function formatRelativeTime(timestamp: bigint | number | Date): string {
  const ms =
    timestamp instanceof Date
      ? timestamp.getTime()
      : typeof timestamp === "bigint"
        ? Number(timestamp / BigInt(1_000_000))
        : timestamp;

  const diff = Date.now() - ms;
  const seconds = Math.floor(diff / 1000);

  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 172800) return "Yesterday";
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  if (seconds < 2592000) return `${Math.floor(seconds / 604800)}w ago`;
  return new Date(ms).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

interface RelativeTimeProps {
  timestamp: bigint | number | Date;
  className?: string;
}

export function RelativeTime({ timestamp, className }: RelativeTimeProps) {
  return (
    <time
      className={className}
      dateTime={new Date(
        Number(
          typeof timestamp === "bigint"
            ? timestamp / BigInt(1_000_000)
            : timestamp,
        ),
      ).toISOString()}
    >
      {formatRelativeTime(timestamp)}
    </time>
  );
}
