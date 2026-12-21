/** One star, drawn once for the form and the admin report. */
export function Star({ filled, size }: { filled: boolean; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden strokeWidth="1.75" strokeLinejoin="round" stroke="var(--dd-black)" fill={filled ? "var(--dd-yellow)" : "white"}>
      <path d="M12 2.6l2.9 5.9 6.5.95-4.7 4.6 1.1 6.45L12 17.45 6.2 20.5l1.1-6.45-4.7-4.6 6.5-.95z" />
    </svg>
  );
}
