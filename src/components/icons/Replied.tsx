import { ChonkIcon, type ChonkIconProps } from "./ChonkIcon";

export const REPLIED_DEFAULT_COLOR = "#2B8A3E";
export const REPLIED_DURATION_MS = 620;

const REPLY_HEAD =
  "M10.26 22.98Q7.00 20.20 10.26 17.42L17.34 11.38Q20.60 8.60 20.60 14.17L20.60 26.23Q20.60 31.80 17.34 29.02Z";

export function Replied(props: ChonkIconProps): React.JSX.Element {
  return (
    <ChonkIcon
      {...props}
      iconName="replied"
      defaultLabel="Replied"
      defaultColor={REPLIED_DEFAULT_COLOR}
      durationMs={REPLIED_DURATION_MS}
    >
      <g className="ci-part ci-reply-echo ci-reply-echo--1">
        <path
          d="M27.5 14.7 A13.3 13.3 0 0 1 40.8 28 A1.8 1.8 0 0 1 37.2 28 A9.7 9.7 0 0 0 27.5 18.3 A1.8 1.8 0 0 1 27.5 14.7Z"
          fill="currentColor"
        />
      </g>
      <g className="ci-part ci-reply-echo ci-reply-echo--2">
        <path
          d="M31.5 9.9 A18.1 18.1 0 0 1 45.8 23.6 A1.6 1.6 0 0 1 42.7 24.4 A14.9 14.9 0 0 0 31.5 13.1 A1.6 1.6 0 0 1 31.5 9.9Z"
          fill="currentColor"
          opacity="0.72"
        />
      </g>
      <g className="ci-part ci-reply">
        <path
          d="M17.5 16.5h11.2c6.9 0 12.6 5.65 12.6 12.6v5.2a3.9 3.9 0 0 1-7.8 0V29.1a4.8 4.8 0 0 0-4.8-4.8H17.5a3.9 3.9 0 0 1 0-7.8Z"
          fill="currentColor"
          opacity="0.88"
        />
        <path d={REPLY_HEAD} fill="currentColor" />
      </g>
    </ChonkIcon>
  );
}
