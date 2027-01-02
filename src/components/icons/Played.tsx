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
      <g className="ci-part ci-play">
        <path d={PLAY_PATH} fill="currentColor" />
      </g>
    </ChonkIcon>
  );
}
