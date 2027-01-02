import { ChonkIcon, useMaskId, type ChonkIconProps } from "./ChonkIcon";

export const LINKED_DEFAULT_COLOR = "#2A62B8";
export const LINKED_DURATION_MS = 600;

export function Linked(props: ChonkIconProps): React.JSX.Element {
  const maskId = useMaskId();
  return (
    <ChonkIcon
      {...props}
      iconName="linked"
      defaultLabel="Linked"
      defaultColor={LINKED_DEFAULT_COLOR}
      durationMs={LINKED_DURATION_MS}
    >
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="-16" y="-16" width="80" height="80">
          <rect x="-16" y="-16" width="80" height="80" fill="white" />
          <g transform="rotate(-45 24 24)">
            <g className="ci-part ci-link-tr-cut">
              <rect
                x="22.2"
                y="18.7"
                width="17"
                height="10.6"
                rx="5.3"
                fill="none"
                stroke="black"
                strokeWidth="7.8"
              />
            </g>
          </g>
        </mask>
      </defs>
      {/* Static un-transformed mask wrapper keeps cutout aligned in viewBox space */}
      <g mask={`url(#${maskId})`}>
        <g transform="rotate(-45 24 24)">
          <g className="ci-part ci-link-bl">
            <rect
              x="8.8"
              y="18.7"
              width="17"
              height="10.6"
              rx="5.3"
              fill="none"
              stroke="currentColor"
              strokeWidth="5"
              opacity="0.88"
            />
          </g>
        </g>
      </g>
      <g transform="rotate(-45 24 24)">
        <g className="ci-part ci-link-tr">
          <rect
            x="22.2"
            y="18.7"
            width="17"
            height="10.6"
            rx="5.3"
            fill="none"
            stroke="currentColor"
            strokeWidth="5"
          />
        </g>
      </g>
    </ChonkIcon>
  );
}
