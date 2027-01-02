import { ChonkIcon, useMaskId, type ChonkIconProps } from "./ChonkIcon";

export const SCHEDULED_DEFAULT_COLOR = "#C94F38";
export const SCHEDULED_DURATION_MS = 620;

export function Scheduled(props: ChonkIconProps): React.JSX.Element {
  const maskId = useMaskId();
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
          <rect x="6" y="17.6" width="36" height="4.2" fill="black" />
          <circle cx="15" cy="31" r="2.1" fill="black" opacity="0.75" />
          <circle cx="22.8" cy="31" r="2.1" fill="black" opacity="0.75" />
          <rect x="27.4" y="26.2" width="9.8" height="9.8" rx="3.4" fill="black" />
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
          <rect x="28.5" y="27.3" width="7.6" height="7.6" rx="2.7" fill="currentColor" />
        </g>
      </g>
    </ChonkIcon>
  );
}
