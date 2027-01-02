import { ChonkIcon, type ChonkIconProps } from "./ChonkIcon";

export const REFRESHED_DEFAULT_COLOR = "#0284C7";
export const REFRESHED_DURATION_MS = 660;

const ARC_TOP =
  "M7.66 19.31 A17 17 0 0 1 39.01 16.02 L33.18 19.12 A10.4 10.4 0 0 0 14 21.13 A3.30 3.30 0 0 1 7.66 19.31Z";
const HEAD_TOP =
  "M37.41 22.79Q40.14 24.15 40.24 21.16L40.45 14.67Q40.55 11.67 37.73 13.30L31.60 16.84Q28.78 18.47 31.50 19.83Z";
const ARC_BOT =
  "M40.34 28.69 A17 17 0 0 1 8.99 31.98 L14.82 28.88 A10.4 10.4 0 0 0 34 26.87 A3.30 3.30 0 0 1 40.34 28.69Z";
const HEAD_BOT =
  "M10.59 25.21Q7.86 23.85 7.76 26.84L7.55 33.33Q7.45 36.33 10.27 34.70L16.40 31.16Q19.22 29.53 16.50 28.17Z";

export function Refreshed(props: ChonkIconProps): React.JSX.Element {
  return (
    <ChonkIcon
      {...props}
      iconName="refreshed"
      defaultLabel="Refreshed"
      defaultColor={REFRESHED_DEFAULT_COLOR}
      durationMs={REFRESHED_DURATION_MS}
    >
      <g className="ci-part ci-ref-spark ci-ref-spark--1">
        <circle cx="42.5" cy="11.5" r="2.6" fill="currentColor" />
      </g>
      <g className="ci-part ci-ref-spark ci-ref-spark--2">
        <circle cx="5.5" cy="36.5" r="2.6" fill="currentColor" opacity="0.82" />
      </g>
      <g className="ci-part ci-loop">
        <path d={ARC_TOP} fill="currentColor" />
        <path d={HEAD_TOP} fill="currentColor" />
        <path d={ARC_BOT} fill="currentColor" opacity="0.82" />
        <path d={HEAD_BOT} fill="currentColor" opacity="0.82" />
      </g>
    </ChonkIcon>
  );
}
