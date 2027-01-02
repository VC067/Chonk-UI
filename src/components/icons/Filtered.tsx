import { ChonkIcon, type ChonkIconProps } from "./ChonkIcon";

export const FILTERED_DEFAULT_COLOR = "#1D7874";
export const FILTERED_DURATION_MS = 620;

export function Filtered(props: ChonkIconProps): React.JSX.Element {
  return (
    <ChonkIcon
      {...props}
      iconName="filtered"
      defaultLabel="Filtered"
      defaultColor={FILTERED_DEFAULT_COLOR}
      durationMs={FILTERED_DURATION_MS}
    >
      <g className="ci-part ci-fdrop ci-fdrop--1">
        <circle cx="22.4" cy="36.5" r="3" fill="currentColor" />
      </g>
      <g className="ci-part ci-fdrop ci-fdrop--2">
        <circle cx="26.2" cy="39.5" r="2.4" fill="currentColor" opacity="0.72" />
      </g>
      <g className="ci-part ci-funnel">
        <path
          d="M6.8 11.4c0-2.5 2-4.4 4.5-4.4h25.4c2.5 0 4.5 1.9 4.5 4.4 0 1.3-.55 2.55-1.5 3.4L29 24.4v10.2c0 1.65-.9 3.15-2.35 3.9l-3.1 1.65c-2.2 1.15-4.8-.45-4.8-2.9V24.4L8.3 14.8c-.95-.85-1.5-2.1-1.5-3.4Z"
          fill="currentColor"
        />
      </g>
    </ChonkIcon>
  );
}
