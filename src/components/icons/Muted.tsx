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
          <g className="ci-part ci-slash">
            <rect
              x="4.5"
              y="19.2"
              width="37"
              height="9.6"
              rx="4.8"
              transform="rotate(42 23 24)"
              fill="black"
            />
          </g>
        </mask>
      </defs>
      <g transform="translate(1.5 0)">
        <g mask={`url(#${maskId})`}>
          <g className="ci-part ci-speaker">
            <path
              d="M8.5 16.5h5.2l8.5-7.1c2.1-1.75 5.3-.25 5.3 2.5v24.2c0 2.75-3.2 4.25-5.3 2.5l-8.5-7.1H8.5C6.01 31.5 4 29.49 4 27v-6c0-2.49 2.01-4.5 4.5-4.5Z"
              fill="currentColor"
            />
          </g>
          <g className="ci-part ci-wave ci-wave--1">
            <path
              d="M32.4 15.6 A13.5 13.5 0 0 1 32.4 32.4 A2.5 2.5 0 0 1 28.9 28.8 A8.5 8.5 0 0 0 28.9 19.2 A2.5 2.5 0 0 1 32.4 15.6Z"
              fill="currentColor"
              opacity="0.88"
            />
          </g>
          <g className="ci-part ci-wave ci-wave--2">
            <path
              d="M38.2 10.6 A20.5 20.5 0 0 1 38.2 37.4 A2.5 2.5 0 0 1 34.7 33.8 A15.5 15.5 0 0 0 34.7 14.2 A2.5 2.5 0 0 1 38.2 10.6Z"
              fill="currentColor"
              opacity="0.72"
            />
          </g>
        </g>
        <g className="ci-part ci-slash">
          <rect
            x="6"
            y="21"
            width="34"
            height="6"
            rx="3"
            transform="rotate(42 23 24)"
            fill="currentColor"
          />
        </g>
      </g>
    </ChonkIcon>
  );
}
