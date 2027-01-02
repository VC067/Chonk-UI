import { useId } from "react";
import { ChonkIcon, type ChonkIconProps } from "./ChonkIcon";

export const HIDDEN_DEFAULT_COLOR = "#6C528A";
export const HIDDEN_DURATION_MS = 580;

export function Hidden(props: ChonkIconProps): React.JSX.Element {
  const maskId = useId();
  return (
    <ChonkIcon
      {...props}
      iconName="hidden"
      defaultLabel="Hidden"
      defaultColor={HIDDEN_DEFAULT_COLOR}
      durationMs={HIDDEN_DURATION_MS}
    >
      <defs>
        <mask id={maskId}>
          <rect x="0" y="0" width="48" height="48" fill="white" />
          <circle cx="24" cy="24" r="7.4" fill="black" />
          <g className="ci-part ci-slash-cut">
            <line
              x1="7.5"
              y1="7.5"
              x2="40.5"
              y2="40.5"
              stroke="black"
              strokeWidth="8"
              strokeLinecap="round"
            />
          </g>
        </mask>
      </defs>
      <g className="ci-part ci-eye" mask={`url(#${maskId})`}>
        <path
          d="M4.2 26.2a4.6 4.6 0 0 1 0-4.4C8.9 13.6 15.8 10 24 10s15.1 3.6 19.8 11.8a4.6 4.6 0 0 1 0 4.4C39.1 34.4 32.2 38 24 38s-15.1-3.6-19.8-11.8Z"
          fill="currentColor"
        />
      </g>
      <g className="ci-part ci-pupil" mask={`url(#${maskId})`}>
        <circle cx="24" cy="24" r="4.1" fill="currentColor" />
      </g>
      <g className="ci-part ci-slash">
        <line
          x1="7.5"
          y1="7.5"
          x2="40.5"
          y2="40.5"
          stroke="currentColor"
          strokeWidth="4.4"
          strokeLinecap="round"
        />
      </g>
    </ChonkIcon>
  );
}
