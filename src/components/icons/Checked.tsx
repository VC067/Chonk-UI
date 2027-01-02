import { ChonkIcon, type ChonkIconProps } from "./ChonkIcon";

export const CHECKED_DEFAULT_COLOR = "#16A34A";
export const CHECKED_DURATION_MS = 600;

export function Checked(props: ChonkIconProps): React.JSX.Element {
  return (
    <ChonkIcon
      {...props}
      iconName="checked"
      defaultLabel="Checked"
      defaultColor={CHECKED_DEFAULT_COLOR}
      durationMs={CHECKED_DURATION_MS}
    >
      <g className="ci-part ci-badge">
        <rect x="5" y="5" width="38" height="38" rx="13.5" fill="currentColor" />
        <g className="ci-part ci-check">
          <path
            d="M14.6 25.1a3.2 3.2 0 0 1 4.5-4.55l3.15 3.15 7.4-8.1a3.2 3.2 0 1 1 4.72 4.32l-9.65 10.55a3.2 3.2 0 0 1-4.63.1l-5.5-5.47Z"
            fill="var(--ci-inner)"
          />
        </g>
      </g>
    </ChonkIcon>
  );
}
