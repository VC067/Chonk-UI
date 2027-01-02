import { useId } from "react";
import { ChonkIcon, type ChonkIconProps } from "./ChonkIcon";

export const SCHEDULED_DEFAULT_COLOR = "#C94F38";
export const SCHEDULED_DURATION_MS = 620;

export function Scheduled(props: ChonkIconProps): React.JSX.Element {
  const maskId = useId();
  return (
    <ChonkIcon
      {...props}
      iconName="scheduled"
      defaultLabel="Scheduled"
      defaultColor={SCHEDULED_DEFAULT_COLOR}
      durationMs={SCHEDULED_DURATION_MS}
    >
      <defs>
        <mask id={maskId}>
          <rect x="0" y="0" width="48" height="48" fill="white" />
          <rect x="6" y="18" width="36" height="3.4" fill="black" />
          <circle cx="15.5" cy="31" r="2.7" fill="black" />
          <circle cx="24" cy="31" r="2.7" fill="black" />
          <g className="ci-part ci-cal-dot-hole">
            <circle cx="32.5" cy="31" r="4.6" fill="black" />
          </g>
        </mask>
      </defs>
      <g className="ci-part ci-cal-tabs">
        <rect x="13" y="5.5" width="6.4" height="10" rx="3.2" fill="currentColor" opacity="0.86" />
        <rect x="28.6" y="5.5" width="6.4" height="10" rx="3.2" fill="currentColor" opacity="0.86" />
      </g>
      <g className="ci-part ci-cal-body">
        <g mask={`url(#${maskId})`}>
          <rect x="6" y="10.5" width="36" height="31.5" rx="7.6" fill="currentColor" />
        </g>
        <g className="ci-part ci-cal-dot">
          <circle cx="32.5" cy="31" r="2.9" fill="currentColor" />
        </g>
      </g>
    </ChonkIcon>
  );
}
