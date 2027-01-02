import { useId } from "react";
import { ChonkIcon, type ChonkIconProps } from "./ChonkIcon";

export const NOTIFIED_DEFAULT_COLOR = "#F08A00";
export const NOTIFIED_DURATION_MS = 660;

export function Notified(props: ChonkIconProps): React.JSX.Element {
  const maskId = useId();
  return (
    <ChonkIcon
      {...props}
      iconName="notified"
      defaultLabel="Notified"
      defaultColor={NOTIFIED_DEFAULT_COLOR}
      durationMs={NOTIFIED_DURATION_MS}
    >
      <defs>
        <mask id={maskId}>
          <rect x="0" y="0" width="48" height="48" fill="white" />
          <g className="ci-part ci-dot-cut">
            <circle cx="37.2" cy="10.8" r="7.2" fill="black" />
          </g>
        </mask>
      </defs>
      <g className="ci-part ci-bell">
        <g className="ci-part ci-clapper">
          <circle cx="24" cy="38.2" r="4.8" fill="currentColor" opacity="0.86" />
        </g>
        <g mask={`url(#${maskId})`}>
          <circle cx="24" cy="8.2" r="3.4" fill="currentColor" />
          <path
            d="M24 9.8c-7.3 0-12.2 5.2-12.2 12.6v5.3c0 1.4-.55 2.75-1.55 3.7l-1.5 1.45A2.75 2.75 0 0 0 10.65 37.6h26.7a2.75 2.75 0 0 0 1.9-4.75l-1.5-1.45a5.1 5.1 0 0 1-1.55-3.7v-5.3c0-7.4-4.9-12.6-12.2-12.6Z"
            fill="currentColor"
          />
        </g>
      </g>
      <g className="ci-part ci-dot">
        <circle cx="37.2" cy="10.8" r="5" fill="currentColor" />
      </g>
    </ChonkIcon>
  );
}
