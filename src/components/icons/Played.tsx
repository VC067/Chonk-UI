import { ChonkIcon, type ChonkIconProps } from "./ChonkIcon";

export const PLAYED_DEFAULT_COLOR = "#E0314A";
export const PLAYED_DURATION_MS = 580;

const PLAY_PATH =
  "M12.50 15.15Q12.50 8.20 18.29 11.68L33.01 20.52Q38.80 24.00 33.01 27.48L18.29 36.32Q12.50 39.80 12.50 32.85Z";

export function Played(props: ChonkIconProps): React.JSX.Element {
  return (
    <ChonkIcon
      {...props}
      iconName="played"
      defaultLabel="Played"
      defaultColor={PLAYED_DEFAULT_COLOR}
      durationMs={PLAYED_DURATION_MS}
    >
      <g className="ci-part ci-play-arc ci-play-arc--1">
        <path
          d="M36.9 17.6 A10.2 10.2 0 0 1 36.9 30.4 A2 2 0 0 1 33.8 27.8 A6.4 6.4 0 0 0 33.8 20.2 A2 2 0 0 1 36.9 17.6Z"
          fill="currentColor"
        />
      </g>
      <g className="ci-part ci-play-arc ci-play-arc--2">
        <path
          d="M41.7 13.9 A16 16 0 0 1 41.7 34.1 A1.8 1.8 0 0 1 39 31.7 A12.4 12.4 0 0 0 39 16.3 A1.8 1.8 0 0 1 41.7 13.9Z"
          fill="currentColor"
          opacity="0.72"
        />
      </g>
      <g className="ci-part ci-play">
        <path d={PLAY_PATH} fill="currentColor" />
      </g>
    </ChonkIcon>
  );
}
