import { ChonkIcon, type ChonkIconProps } from "./ChonkIcon";

export const SHARED_DEFAULT_COLOR = "#0EA5B7";
export const SHARED_DURATION_MS = 620;

export function Shared(props: ChonkIconProps): React.JSX.Element {
  return (
    <ChonkIcon
      {...props}
      iconName="shared"
      defaultLabel="Shared"
      defaultColor={SHARED_DEFAULT_COLOR}
      durationMs={SHARED_DURATION_MS}
    >
      <g className="ci-part ci-branch ci-branch--top">
        <line
          x1="12.5"
          y1="24"
          x2="34.5"
          y2="11.5"
          stroke="currentColor"
          strokeWidth="5.6"
          strokeLinecap="round"
          opacity="0.7"
        />
        <circle cx="34.5" cy="11.5" r="5.9" fill="currentColor" />
      </g>
      <g className="ci-part ci-branch ci-branch--bot">
        <line
          x1="12.5"
          y1="24"
          x2="34.5"
          y2="36.5"
          stroke="currentColor"
          strokeWidth="5.6"
          strokeLinecap="round"
          opacity="0.7"
        />
        <circle cx="34.5" cy="36.5" r="5.9" fill="currentColor" />
      </g>
      <g className="ci-part ci-hub">
        <circle cx="12.5" cy="24" r="6.4" fill="currentColor" />
      </g>
    </ChonkIcon>
  );
}
