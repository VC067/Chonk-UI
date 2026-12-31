import { brand } from "../brand";

interface MascotSlotProps {
  className?: string;
}

// MASCOT SLOT: replace the placeholder with the final mascot
export function MascotSlot({ className = "" }: MascotSlotProps): React.JSX.Element {
  if (brand.mascotSrc) {
    return (
      <span aria-hidden="true" className={`inline-flex shrink-0 items-center justify-center ${className}`}>
        <img src={brand.mascotSrc} alt="" className="h-full w-full object-contain" />
      </span>
    );
  }

  return (
    <span aria-hidden="true" className={`inline-flex shrink-0 items-center justify-center ${className}`}>
      <svg viewBox="0 0 48 48" className="h-full w-full" focusable="false" role="presentation">
        <path
          d="M24 4.5c9.2 0 17.5 6.4 19.1 15.2.4 2.3.5 4.9-.2 7.6-1.7 6.9-7.4 12.4-14.9 14.3-2.6.7-5.4.7-8 0C12.5 39.7 6.8 34.2 5.1 27.3c-.7-2.7-.6-5.3-.2-7.6C6.5 10.9 14.8 4.5 24 4.5Z"
          fill="#FFC291"
        />
        <ellipse cx="24" cy="33" rx="10.5" ry="7" fill="#FFF3DF" opacity="0.85" />
        <circle cx="17.5" cy="22.5" r="2.15" fill="#2A1B24" />
        <circle cx="30.5" cy="22.5" r="2.15" fill="#2A1B24" />
        <circle cx="12.8" cy="28.8" r="2.6" fill="#F28F89" opacity="0.75" />
        <circle cx="35.2" cy="28.8" r="2.6" fill="#F28F89" opacity="0.75" />
        <path
          d="M20.8 27.6c1 1.3 2 1.9 3.2 1.9s2.2-.6 3.2-1.9"
          fill="none"
          stroke="#2A1B24"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <circle cx="31" cy="10.5" r="2.4" fill="#FFFBF3" opacity="0.8" />
      </svg>
    </span>
  );
}
