import { ChonkIcon, useMaskId, type ChonkIconProps } from "./ChonkIcon";

export const SAVED_DEFAULT_COLOR = "#B83280";
export const SAVED_DURATION_MS = 580;

export function Saved(props: ChonkIconProps): React.JSX.Element {
  const maskId = useMaskId();
  return (
    <ChonkIcon
      {...props}
      iconName="saved"
      defaultLabel="Saved"
      defaultColor={SAVED_DEFAULT_COLOR}
      durationMs={SAVED_DURATION_MS}
    >
      <defs>
        <mask id={maskId}>
          <rect x="0" y="0" width="48" height="48" fill="white" />
          <circle className="ci-part ci-pip" cx="24" cy="19" r="4.6" fill="black" />
        </mask>
      </defs>
      <g className="ci-part ci-ribbon" mask={`url(#${maskId})`}>
        <path
          d="M15.2 6h17.6c3.4 0 6.2 2.8 6.2 6.2v26.5c0 2.75-3.05 4.35-5.3 2.75L24 34.45l-9.7 7C12.05 43.05 9 41.45 9 38.7V12.2C9 8.8 11.8 6 15.2 6Z"
          fill="currentColor"
        />
      </g>
    </ChonkIcon>
  );
}
