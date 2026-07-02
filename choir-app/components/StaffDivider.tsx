export function StaffDivider({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`h-6 bg-staff-lines opacity-70 ${className}`}
    />
  );
}

export function StaffMark() {
  return (
    <span
      aria-hidden="true"
      className="inline-block h-2.5 w-2.5 rounded-full bg-gold mr-2 align-middle -translate-y-[1px]"
    />
  );
}
