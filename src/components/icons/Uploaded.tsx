import { ChonkIcon, type ChonkIconProps } from "./ChonkIcon";

export const UPLOADED_DEFAULT_COLOR = "#9C36B5";
export const UPLOADED_DURATION_MS = 620;

const ARROW_HEAD =
  "M21.19 8.59Q24.00 5.60 26.81 8.59L33.39 15.61Q36.20 18.60 30.59 18.60L17.41 18.60Q11.80 18.60 14.61 15.61Z";

export function Uploaded(props: ChonkIconProps): React.JSX.Element {
  return (
    <ChonkIcon
      {...props}
      iconName="uploaded"
      defaultLabel="Uploaded"
      defaultColor={UPLOADED_DEFAULT_COLOR}
      durationMs={UPLOADED_DURATION_MS}
    >
      <g className="ci-part ci-ul-puff ci-ul-puff--l">
        <circle cx="17" cy="30.5" r="2.5" fill="currentColor" opacity="0.7" />
      </g>
      <g className="ci-part ci-ul-puff ci-ul-puff--r">
        <circle cx="31" cy="30.5" r="2.5" fill="currentColor" opacity="0.7" />
      </g>
      <g className="ci-part ci-tray">
        <path
          d="M6 29.5c0-2.2 1.8-4 4-4s4 1.8 4 4v2.6c0 1.4 1.15 2.55 2.55 2.55h14.9c1.4 0 2.55-1.15 2.55-2.55v-2.6c0-2.2 1.8-4 4-4s4 1.8 4 4v3.8c0 4.95-4 8.95-8.95 8.95h-18.1C10 42.25 6 38.25 6 33.3v-3.8Z"
          fill="currentColor"
        />
      </g>
      <g className="ci-part ci-arrow">
        <rect x="19.2" y="14" width="9.6" height="17" rx="4.8" fill="currentColor" />
        <path d={ARROW_HEAD} fill="currentColor" />
      </g>
    </ChonkIcon>
  );
}
