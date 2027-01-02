import { ChonkIcon, useMaskId, type ChonkIconProps } from "./ChonkIcon";

export const CAPTURED_DEFAULT_COLOR = "#3B52A0";
export const CAPTURED_DURATION_MS = 600;

export function Captured(props: ChonkIconProps): React.JSX.Element {
  const maskId = useMaskId();
  return (
    <ChonkIcon
      {...props}
      iconName="captured"
      defaultLabel="Captured"
      defaultColor={CAPTURED_DEFAULT_COLOR}
      durationMs={CAPTURED_DURATION_MS}
    >
      <defs>
        <mask id={maskId}>
          <rect x="0" y="0" width="48" height="48" fill="white" />
          <circle cx="24" cy="26.5" r="8.4" fill="black" />
          <circle cx="35.6" cy="19" r="2.6" fill="black" />
        </mask>
      </defs>
      <g className="ci-part ci-camera">
        <g mask={`url(#${maskId})`}>
          <rect x="15.5" y="7.5" width="17" height="9" rx="4.2" fill="currentColor" />
          <rect x="5" y="12.5" width="38" height="27.5" rx="7.8" fill="currentColor" />
        </g>
        <g className="ci-part ci-shutter-dot">
          <circle cx="24" cy="26.5" r="4.6" fill="currentColor" opacity="0.88" />
        </g>
      </g>
      <g className="ci-part ci-flash">
        <path
          d="M39 2.6c1.2 4.2 2.6 5.6 6.8 6.8-4.2 1.2-5.6 2.6-6.8 6.8-1.2-4.2-2.6-5.6-6.8-6.8 4.2-1.2 5.6-2.6 6.8-6.8Z"
          fill="currentColor"
        />
      </g>
    </ChonkIcon>
  );
}
