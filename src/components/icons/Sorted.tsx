import { ChonkIcon, type ChonkIconProps } from "./ChonkIcon";

export const SORTED_DEFAULT_COLOR = "#199A8E";
export const SORTED_DURATION_MS = 600;

const UP_HEAD =
  "M13.27 8.98Q15.50 6.20 17.73 8.98L22.57 15.02Q24.80 17.80 20.34 17.80L10.66 17.80Q6.20 17.80 8.43 15.02Z";
const DOWN_HEAD =
  "M34.73 39.02Q32.50 41.80 30.27 39.02L25.43 32.98Q23.20 30.20 27.66 30.20L37.34 30.20Q41.80 30.20 39.57 32.98Z";

export function Sorted(props: ChonkIconProps): React.JSX.Element {
  return (
    <ChonkIcon
      {...props}
      iconName="sorted"
      defaultLabel="Sorted"
      defaultColor={SORTED_DEFAULT_COLOR}
      durationMs={SORTED_DURATION_MS}
    >
      <g className="ci-part ci-sort-up">
        <rect x="11.7" y="13" width="7.6" height="27.2" rx="3.8" fill="currentColor" />
        <path d={UP_HEAD} fill="currentColor" />
      </g>
      <g className="ci-part ci-sort-down">
        <rect x="28.7" y="7.8" width="7.6" height="27.2" rx="3.8" fill="currentColor" opacity="0.72" />
        <path d={DOWN_HEAD} fill="currentColor" opacity="0.72" />
      </g>
    </ChonkIcon>
  );
}
