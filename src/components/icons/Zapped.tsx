import { ChonkIcon, type ChonkIconProps } from "./ChonkIcon";

export const ZAPPED_DEFAULT_COLOR = "#74B00B";
export const ZAPPED_DURATION_MS = 600;

const ZAP_PATH =
  "M28.04 7.50Q28.50 5.00 25.70 8.49L13.45 23.75Q11.00 26.80 12.57 26.80L20.18 26.80Q22.20 26.80 21.59 29.75L19.31 40.74Q18.80 43.20 21.56 39.81L34.62 23.76Q37.20 20.60 35.58 20.60L27.69 20.60Q25.60 20.60 26.12 17.79Z";

export function Zapped(props: ChonkIconProps): React.JSX.Element {
  return (
    <ChonkIcon
      {...props}
      iconName="zapped"
      defaultLabel="Zapped"
      defaultColor={ZAPPED_DEFAULT_COLOR}
      durationMs={ZAPPED_DURATION_MS}
    >
      <g className="ci-part ci-zspark ci-zspark--1">
        <circle cx="9.5" cy="14" r="2.6" fill="currentColor" />
      </g>
      <g className="ci-part ci-zspark ci-zspark--2">
        <circle cx="38.5" cy="34" r="2.4" fill="currentColor" />
      </g>
      <g className="ci-part ci-bolt">
        <path d={ZAP_PATH} fill="currentColor" />
      </g>
    </ChonkIcon>
  );
}
