import { ChonkIcon, useMaskId, type ChonkIconProps } from "./ChonkIcon";

export const VERIFIED_DEFAULT_COLOR = "#0B72C9";
export const VERIFIED_DURATION_MS = 620;

export function Verified(props: ChonkIconProps): React.JSX.Element {
  const maskId = useMaskId();
  return (
    <ChonkIcon
      {...props}
      iconName="verified"
      defaultLabel="Verified"
      defaultColor={VERIFIED_DEFAULT_COLOR}
      durationMs={VERIFIED_DURATION_MS}
    >
      <defs>
        <mask id={maskId}>
          <rect x="0" y="0" width="48" height="48" fill="white" />
          <g className="ci-part ci-vcheck">
            <path
              d="M15.4 24.4a3 3 0 0 1 4.24-4.24l2.75 2.75 6.35-6.95a3 3 0 1 1 4.44 4.04l-8.46 9.25a3 3 0 0 1-4.34.1l-4.98-4.95Z"
              fill="black"
            />
          </g>
        </mask>
      </defs>
      <g className="ci-part ci-shield" mask={`url(#${maskId})`}>
        <path
          d="M24 5.4c1.1 0 2.2.28 3.2.82l11.2 4.65a5.5 5.5 0 0 1 3.35 5.08v6.2c0 9.65-6.25 16.95-15.65 20.15a6.6 6.6 0 0 1-4.2 0C12.5 39.1 6.25 31.8 6.25 22.15v-6.2a5.5 5.5 0 0 1 3.35-5.08l11.2-4.65c1-.54 2.1-.82 3.2-.82Z"
          fill="currentColor"
        />
      </g>
      <g className="ci-part ci-ver-spark">
        <path
          d="M40.5 4.8c.8 2.6 1.6 3.4 4.2 4.2-2.6.8-3.4 1.6-4.2 4.2-.8-2.6-1.6-3.4-4.2-4.2 2.6-.8 3.4-1.6 4.2-4.2Z"
          fill="currentColor"
        />
      </g>
    </ChonkIcon>
  );
}
