import { ChonkIcon, useMaskId, type ChonkIconProps } from "./ChonkIcon";

export const HIDDEN_DEFAULT_COLOR = "#6C528A";
export const HIDDEN_DURATION_MS = 580;

export function Hidden(props: ChonkIconProps): React.JSX.Element {
  const eyeMaskId = useMaskId("eye");
  const pupilMaskId = useMaskId("pupil");
  return (
    <ChonkIcon
      {...props}
      iconName="hidden"
      defaultLabel="Hidden"
      defaultColor={HIDDEN_DEFAULT_COLOR}
      durationMs={HIDDEN_DURATION_MS}
    >
      <defs>
        <mask id={eyeMaskId}>
          <rect x="0" y="0" width="48" height="48" fill="white" />
          <circle cx="24" cy="24" r="7.4" fill="black" />
          <g className="ci-part ci-slash-cut">
            <rect
              x="1.5"
              y="19.8"
              width="45"
              height="8.4"
              rx="4.2"
              transform="rotate(42 24 24)"
              fill="black"
            />
          </g>
        </mask>
        <mask id={pupilMaskId}>
          <rect x="0" y="0" width="48" height="48" fill="white" />
          <g className="ci-part ci-slash-cut">
            <rect
              x="1.5"
              y="19.8"
              width="45"
              height="8.4"
              rx="4.2"
              transform="rotate(42 24 24)"
              fill="black"
            />
          </g>
        </mask>
      </defs>
      <g className="ci-part ci-eye" mask={`url(#${eyeMaskId})`}>
        <path
          d="M4.2 26.2a4.6 4.6 0 0 1 0-4.4C8.9 13.6 15.8 10 24 10s15.1 3.6 19.8 11.8a4.6 4.6 0 0 1 0 4.4C39.1 34.4 32.2 38 24 38s-15.1-3.6-19.8-11.8Z"
          fill="currentColor"
        />
      </g>
      <g className="ci-part ci-pupil" mask={`url(#${pupilMaskId})`}>
        <circle cx="24" cy="24" r="4.2" fill="currentColor" />
      </g>
      <g className="ci-part ci-slash">
        <rect
          x="3"
          y="21.4"
          width="42"
          height="5.2"
          rx="2.6"
          transform="rotate(42 24 24)"
          fill="currentColor"
        />
      </g>
    </ChonkIcon>
  );
}
