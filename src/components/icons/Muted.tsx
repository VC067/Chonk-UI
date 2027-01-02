import { useId } from "react";
import { ChonkIcon, type ChonkIconProps } from "./ChonkIcon";

export const MUTED_DEFAULT_COLOR = "#E05A2B";
export const MUTED_DURATION_MS = 560;

export function Muted(props: ChonkIconProps): React.JSX.Element {
  const maskId = useId();
  return (
    <ChonkIcon
      {...props}
      iconName="muted"
      defaultLabel="Muted"
      defaultColor={MUTED_DEFAULT_COLOR}
      durationMs={MUTED_DURATION_MS}
    >
      <defs>
        <mask id={maskId}>
          <rect x="0" y="0" width="48" height="48" fill="white" />
          <g className="ci-part ci-slash-cut">
            <line
              x1="7.5"
              y1="7.5"
              x2="40.5"
              y2="40.5"
              stroke="black"
              strokeWidth="8.2"
              strokeLinecap="round"
            />
          </g>
        </mask>
      </defs>
      <g mask={`url(#${maskId})`}>
        <g className="ci-part ci-speaker">
          <path
            d="M8.5 17h5.1l8.6-7.2c2.1-1.75 5.3-.25 5.3 2.5v23.4c0 2.75-3.2 4.25-5.3 2.5l-8.6-7.2H8.5C6.01 31 4 28.99 4 26.5v-5C4 19.01 6.01 17 8.5 17Z"
            fill="currentColor"
          />
        </g>
        <g className="ci-part ci-wave ci-wave--1">
          <path
            d="M32.4 15.6 A13.5 13.5 0 0 1 32.4 32.4 A2.4 2.4 0 0 1 29 28.9 A8.6 8.6 0 0 0 29 19.1 A2.4 2.4 0 0 1 32.4 15.6Z"
            fill="currentColor"
            opacity="0.88"
          />
        </g>
        <g className="ci-part ci-wave ci-wave--2">
          <path
            d="M38.2 10.6 A20.5 20.5 0 0 1 38.2 37.4 A2.4 2.4 0 0 1 34.8 33.9 A15.6 15.6 0 0 0 34.8 14.1 A2.4 2.4 0 0 1 38.2 10.6Z"
            fill="currentColor"
            opacity="0.72"
          />
        </g>
      </g>
      <g className="ci-part ci-slash">
        <line
          x1="7.5"
          y1="7.5"
          x2="40.5"
          y2="40.5"
          stroke="currentColor"
          strokeWidth="4.6"
          strokeLinecap="round"
        />
      </g>
    </ChonkIcon>
  );
}
