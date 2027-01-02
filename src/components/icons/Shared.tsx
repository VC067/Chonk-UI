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
      {/* Single translucent group keeps overlapping branch stems uniform behind hub/nodes */}
      <g opacity="0.7">
        <g className="ci-part ci-branch ci-branch--top">
          <rect
            x="10.8"
            y="14.9"
            width="25.4"
            height="5.8"
            rx="2.9"
            transform="rotate(-29.6 23.5 17.8)"
            fill="currentColor"
          />
        </g>
        <g className="ci-part ci-branch ci-branch--bot">
          <rect
            x="10.8"
            y="27.3"
            width="25.4"
            height="5.8"
            rx="2.9"
            transform="rotate(29.6 23.5 30.2)"
            fill="currentColor"
          />
        </g>
      </g>
      <g className="ci-part ci-branch ci-branch--top">
        <circle cx="34.5" cy="11.5" r="5.9" fill="currentColor" />
      </g>
      <g className="ci-part ci-branch ci-branch--bot">
        <circle cx="34.5" cy="36.5" r="5.9" fill="currentColor" />
      </g>
      <g className="ci-part ci-hub">
        <circle cx="12.5" cy="24" r="6.4" fill="currentColor" />
      </g>
    </ChonkIcon>
  );
}
