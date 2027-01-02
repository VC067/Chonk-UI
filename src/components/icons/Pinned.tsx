import { ChonkIcon, type ChonkIconProps } from "./ChonkIcon";

export const PINNED_DEFAULT_COLOR = "#D6285A";
export const PINNED_DURATION_MS = 600;

export function Pinned(props: ChonkIconProps): React.JSX.Element {
  return (
    <ChonkIcon
      {...props}
      iconName="pinned"
      defaultLabel="Pinned"
      defaultColor={PINNED_DEFAULT_COLOR}
      durationMs={PINNED_DURATION_MS}
    >
      <g className="ci-part ci-pin-dot">
        <ellipse cx="24" cy="40.2" rx="7.6" ry="2.7" fill="currentColor" opacity="0.32" />
      </g>
      <g className="ci-part ci-pin">
        <rect x="13.5" y="6.2" width="21" height="7.4" rx="3.7" fill="currentColor" />
        <path
          d="M17.5 11.5h13l1.4 10.6c2.6 1.1 4.6 3.2 4.6 5.8 0 1.9-1.5 3.4-3.4 3.4H14.9c-1.9 0-3.4-1.5-3.4-3.4 0-2.6 2-4.7 4.6-5.8l1.4-10.6Z"
          fill="currentColor"
          opacity="0.92"
        />
        <path
          d="M21 29h6l-1.45 9.2a1.57 1.57 0 0 1-3.1 0L21 29Z"
          fill="currentColor"
        />
      </g>
    </ChonkIcon>
  );
}
