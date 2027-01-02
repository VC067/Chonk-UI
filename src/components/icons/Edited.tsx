import { ChonkIcon, type ChonkIconProps } from "./ChonkIcon";

export const EDITED_DEFAULT_COLOR = "#D47A08";
export const EDITED_DURATION_MS = 640;

export function Edited(props: ChonkIconProps): React.JSX.Element {
  return (
    <ChonkIcon
      {...props}
      iconName="edited"
      defaultLabel="Edited"
      defaultColor={EDITED_DEFAULT_COLOR}
      durationMs={EDITED_DURATION_MS}
    >
      <g className="ci-part ci-baseline">
        <rect x="8.5" y="38.2" width="25.5" height="5" rx="2.5" fill="currentColor" />
      </g>
      <g className="ci-part ci-ink-dot">
        <circle cx="38.2" cy="40.7" r="2.7" fill="currentColor" />
      </g>
      <g className="ci-part ci-pencil">
        <g transform="translate(1 -2.5) rotate(-45 24 22)">
          <rect x="9.5" y="15.8" width="22.5" height="12.4" rx="3.4" fill="currentColor" />
          <rect x="33.6" y="15.8" width="7.2" height="12.4" rx="3.4" fill="currentColor" opacity="0.62" />
          <path
            d="M9.8 16.3Q7.9 16.3 7 18L4.3 21.1Q3.5 22 4.3 22.9L7 26Q7.9 27.7 9.8 27.7Z"
            fill="currentColor"
            opacity="0.72"
          />
        </g>
      </g>
    </ChonkIcon>
  );
}
