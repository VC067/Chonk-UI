import { ChonkIcon, type ChonkIconProps } from "./ChonkIcon";

export const SENT_DEFAULT_COLOR = "#2578F0";
export const SENT_DURATION_MS = 640;

export function Sent(props: ChonkIconProps): React.JSX.Element {
  return (
    <ChonkIcon
      {...props}
      iconName="sent"
      defaultLabel="Sent"
      defaultColor={SENT_DEFAULT_COLOR}
      durationMs={SENT_DURATION_MS}
    >
      <g className="ci-part ci-puff ci-puff--1">
        <circle cx="14" cy="34.5" r="3" fill="currentColor" opacity="0.65" />
      </g>
      <g className="ci-part ci-puff ci-puff--2">
        <circle cx="9.5" cy="40" r="2.2" fill="currentColor" opacity="0.45" />
      </g>
      <g className="ci-part ci-plane">
        <path
          d="M40.3 7.7Q43.4 6.5 42.2 9.6L31.4 39.2Q30.1 42.9 28 39.5L21.9 29.2Q20.7 27.3 18.8 26.1L8.5 20Q5.1 17.9 8.8 16.6Z"
          fill="currentColor"
        />
        <path
          d="M40.8 9.2L21.4 26.6Q20.2 27.7 21.1 29.1L27.6 39.8Q28.9 41.8 30.2 39.2L41.8 9.9Q42.2 8.2 40.8 9.2Z"
          fill="var(--ci-inner)"
          opacity="0.28"
        />
      </g>
    </ChonkIcon>
  );
}
