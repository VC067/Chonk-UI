import { ChonkIcon, type ChonkIconProps } from "./ChonkIcon";

export const LIKED_DEFAULT_COLOR = "#E8436A";
export const LIKED_DURATION_MS = 620;

export function Liked(props: ChonkIconProps): React.JSX.Element {
  return (
    <ChonkIcon
      {...props}
      iconName="liked"
      defaultLabel="Liked"
      defaultColor={LIKED_DEFAULT_COLOR}
      durationMs={LIKED_DURATION_MS}
    >
      <g className="ci-part ci-spark ci-spark--tl">
        <circle cx="8.5" cy="9" r="2.6" fill="currentColor" />
      </g>
      <g className="ci-part ci-spark ci-spark--tr">
        <circle cx="39.5" cy="9" r="2.4" fill="currentColor" />
      </g>
      <g className="ci-part ci-spark ci-spark--bl">
        <circle cx="7" cy="27.5" r="2.2" fill="currentColor" />
      </g>
      <g className="ci-part ci-spark ci-spark--br">
        <circle cx="41" cy="27.5" r="2.2" fill="currentColor" />
      </g>
      <g className="ci-part ci-heart">
        <path
          d="M24 41.2c-.9 0-1.8-.32-2.5-.9C14.1 34.3 6.2 27.6 6.2 18.6c0-6.25 4.7-10.9 10.6-10.9 3 0 5.5 1.35 7.2 3.5 1.7-2.15 4.2-3.5 7.2-3.5 5.9 0 10.6 4.65 10.6 10.9 0 9-7.9 15.7-15.3 21.7-.7.58-1.6.9-2.5.9Z"
          fill="currentColor"
        />
        <ellipse
          cx="15.4"
          cy="16.4"
          rx="3.4"
          ry="2.2"
          transform="rotate(-32 15.4 16.4)"
          fill="var(--ci-inner)"
          opacity="0.34"
        />
      </g>
    </ChonkIcon>
  );
}
