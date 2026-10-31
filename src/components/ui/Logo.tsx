/** StayNest mark — a house outline cradling a nest curve, plus the wordmark. */
export function Logo({ withText = true, className = "" }: { withText?: boolean; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 text-primary-02 ${className}`}>
      <svg
        viewBox="0 0 32 32"
        className="h-8 w-8"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M4 14.5 16 4l12 10.5" />
        <path d="M7.5 12v13.5a2.5 2.5 0 0 0 2.5 2.5h12a2.5 2.5 0 0 0 2.5-2.5V12" />
        <path d="M11 19.5c1.6 2.4 3.2 3.5 5 3.5s3.4-1.1 5-3.5" />
      </svg>
      {withText && <span className="text-[22px] font-bold tracking-tight">staynest</span>}
    </span>
  );
}
