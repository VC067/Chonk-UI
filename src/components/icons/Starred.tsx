import { ChonkIcon, type ChonkIconProps } from "./ChonkIcon";

export const STARRED_DEFAULT_COLOR = "#E6AC00";
export const STARRED_DURATION_MS = 640;

const STAR_PATH =
  "M21.76 9.12Q24.00 5.30 26.24 9.12L27.99 12.10Q30.23 15.92 34.56 16.88L37.93 17.62Q42.26 18.57 39.32 21.88L37.03 24.46Q34.08 27.78 34.51 32.19L34.85 35.62Q35.29 40.03 31.22 38.26L28.06 36.88Q24.00 35.10 19.94 36.88L16.78 38.26Q12.71 40.03 13.15 35.62L13.49 32.19Q13.92 27.78 10.97 24.46L8.68 21.88Q5.74 18.57 10.07 17.62L13.44 16.88Q17.77 15.92 20.01 12.10Z";

export function Starred(props: ChonkIconProps): React.JSX.Element {
  return (
    <ChonkIcon
      {...props}
      iconName="starred"
      defaultLabel="Starred"
      defaultColor={STARRED_DEFAULT_COLOR}
      durationMs={STARRED_DURATION_MS}
    >
      <g className="ci-part ci-twinkle ci-twinkle--1">
        <path
          d="M11 6.5c.8 2.4 1.6 3.2 4 4-2.4.8-3.2 1.6-4 4-.8-2.4-1.6-3.2-4-4 2.4-.8 3.2-1.6 4-4Z"
          fill="currentColor"
        />
      </g>
      <g className="ci-part ci-twinkle ci-twinkle--2">
        <path
          d="M38.5 7c.7 2 1.3 2.6 3.3 3.3-2 .7-2.6 1.3-3.3 3.3-.7-2-1.3-2.6-3.3-3.3 2-.7 2.6-1.3 3.3-3.3Z"
          fill="currentColor"
        />
      </g>
      <g className="ci-part ci-twinkle ci-twinkle--3">
        <path
          d="M24 39.2c.6 1.8 1.2 2.4 3 3-1.8.6-2.4 1.2-3 3-.6-1.8-1.2-2.4-3-3 1.8-.6 2.4-1.2 3-3Z"
          fill="currentColor"
        />
      </g>
      <g className="ci-part ci-star">
        <path d={STAR_PATH} fill="currentColor" />
      </g>
    </ChonkIcon>
  );
}
