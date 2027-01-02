import { ChonkIcon, type ChonkIconProps } from "./ChonkIcon";

export const FLAGGED_DEFAULT_COLOR = "#E84A7F";
export const FLAGGED_DURATION_MS = 620;

export function Flagged(props: ChonkIconProps): React.JSX.Element {
  return (
    <ChonkIcon
      {...props}
      iconName="flagged"
      defaultLabel="Flagged"
      defaultColor={FLAGGED_DEFAULT_COLOR}
      durationMs={FLAGGED_DURATION_MS}
    >
      <g className="ci-part ci-pennant">
        <path
          d="M13.5 8.2h23.8c2.65 0 4 3.2 2.15 5.1L34.7 18.2l4.75 4.9c1.85 1.9.5 5.1-2.15 5.1H13.5V8.2Z"
          fill="currentColor"
          opacity="0.88"
        />
      </g>
      <g className="ci-part ci-pole">
        <rect x="10.2" y="6" width="6.2" height="36.2" rx="3.1" fill="currentColor" />
      </g>
    </ChonkIcon>
  );
}
