import { ChonkIcon, type ChonkIconProps } from "./ChonkIcon";

export const DOWNLOADED_DEFAULT_COLOR = "#7C5CE6";
export const DOWNLOADED_DURATION_MS = 620;

export function Downloaded(props: ChonkIconProps): React.JSX.Element {
  return (
    <ChonkIcon
      {...props}
      iconName="downloaded"
      defaultLabel="Downloaded"
      defaultColor={DOWNLOADED_DEFAULT_COLOR}
      durationMs={DOWNLOADED_DURATION_MS}
    >
      <g className="ci-part ci-dl-splash ci-dl-splash--l">
        <circle cx="8.5" cy="23.5" r="2.7" fill="currentColor" />
      </g>
      <g className="ci-part ci-dl-splash ci-dl-splash--r">
        <circle cx="39.5" cy="23.5" r="2.7" fill="currentColor" />
      </g>
      <g className="ci-part ci-tray">
        <path
          d="M6 29.5c0-2.2 1.8-4 4-4s4 1.8 4 4v2.6c0 1.4 1.15 2.55 2.55 2.55h14.9c1.4 0 2.55-1.15 2.55-2.55v-2.6c0-2.2 1.8-4 4-4s4 1.8 4 4v3.8c0 4.95-4 8.95-8.95 8.95h-18.1C10 42.25 6 38.25 6 33.3v-3.8Z"
          fill="currentColor"
        />
      </g>
      <g className="ci-part ci-arrow">
        <rect x="19.2" y="5.5" width="9.6" height="19" rx="4.8" fill="currentColor" />
        <path
          d="M14.1 18.6Q10.8 18.6 13.1 21L21.9 30Q24 32.1 26.1 30L34.9 21Q37.2 18.6 33.9 18.6Z"
          fill="currentColor"
        />
      </g>
    </ChonkIcon>
  );
}
