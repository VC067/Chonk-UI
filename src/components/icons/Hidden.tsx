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
          <circle className="ci-part ci-pupil-hole" cx="24" cy="24" r="7.2" fill="black" />
          <g className="ci-part ci-slash">
            <rect
              x="1.5"
              y="19.6"
              width="45"
              height="8.8"
              rx="4.4"
              transform="rotate(38 24 24)"
              fill="black"
            />
          </g>
        </mask>
      </defs>
      <g className="ci-part ci-eye" mask={`url(#${maskId})`}>
        <path
          d="M5.2 26.2a4.6 4.6 0 0 1 0-4.4C9.5 13.4 16.2 9.5 24 9.5s14.5 3.9 18.8 12.3a4.6 4.6 0 0 1 0 4.4C38.5 34.6 31.8 38.5 24 38.5s-14.5-3.9-18.8-12.3Z"
          fill="currentColor"
        />
      </g>
      <g className="ci-part ci-pupil" mask={`url(#${maskId})`}>
        <circle cx="24" cy="24" r="4.1" fill="currentColor" />
      </g>
      <g className="ci-part ci-slash">
        <rect
          x="3"
          y="21.4"
          width="42"
          height="5.2"
          rx="2.6"
          transform="rotate(38 24 24)"
          fill="currentColor"
        />
      </g>
    </ChonkIcon>
  );
}
