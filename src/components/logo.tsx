export function LogoMark({ className = "size-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="18" fill="#ffc53d" />
      <path d="M14 21c6-3 12-3 18 1v26c-6-4-12-4-18-1z" fill="#fff" stroke="#24304a" strokeWidth="3" strokeLinejoin="round" />
      <path d="M50 21c-6-3-12-3-18 1v26c6-4 12-4 18-1z" fill="#fff" stroke="#24304a" strokeWidth="3" strokeLinejoin="round" />
      <path d="M46 8l1.6 3.4L51 13l-3.4 1.6L46 18l-1.6-3.4L41 13l3.4-1.6z" fill="#24304a" />
    </svg>
  );
}
