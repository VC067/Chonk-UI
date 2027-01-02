import { useId } from "react";
import { ChonkIcon, type ChonkIconProps } from "./ChonkIcon";

export const LOCKED_DEFAULT_COLOR = "#4F46E5";
export const LOCKED_DURATION_MS = 580;

export function Locked(props: ChonkIconProps): React.JSX.Element {
  const maskId = useId();
  return (
    <ChonkIcon
      {...props}
      iconName="locked"
      defaultLabel="Locked"
      defaultColor={LOCKED_DEFAULT_COLOR}
      durationMs={LOCKED_DURATION_MS}
    >
      <defs>
        <mask id={maskId}>
          <rect x="0" y="0" width="48" height="48" fill="white" />
          <circle cx="24" cy="29.6" r="3.9" fill="black" />
          <rect x="21.6" y="31.2" width="4.8" height="6.8" rx="2.4" fill="black" />
        </mask>
      </defs>
      <g className="ci-part ci-shackle">
        <path
          d="M14.5 23.5V18a9.5 9.5 0 0 1 19 0v8.5"
          stroke="currentColor"
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
          opacity="0.88"
        />
      </g>
      <g className="ci-part ci-lock-body" mask={`url(#${maskId})`}>
        <rect x="8.5" y="19.8" width="31" height="23" rx="7.6" fill="currentColor" />
      </g>
    </ChonkIcon>
  );
}
