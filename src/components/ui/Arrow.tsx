export function Arrow({
  diagonal = false,
  className = "",
}: {
  diagonal?: boolean;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className={className}
      style={{ transform: diagonal ? "rotate(-45deg)" : undefined }}
    >
      <path d="M4 12h16M12 4l8 8-8 8" />
    </svg>
  );
}
