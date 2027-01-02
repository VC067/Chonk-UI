import { useId } from "react";
import { ChonkIcon, type ChonkIconProps } from "./ChonkIcon";

export const DELETED_DEFAULT_COLOR = "#DC3B2F";
export const DELETED_DURATION_MS = 640;

export function Deleted(props: ChonkIconProps): React.JSX.Element {
  const maskId = useId();
  return (
    <ChonkIcon
      {...props}
      iconName="deleted"
      defaultLabel="Deleted"
      defaultColor={DELETED_DEFAULT_COLOR}
      durationMs={DELETED_DURATION_MS}
    >
      <defs>
        <mask id={maskId}>
          <rect x="0" y="0" width="48" height="48" fill="white" />
          <rect x="17.8" y="24.5" width="4.4" height="12.5" rx="2.2" fill="black" />
          <rect x="25.8" y="24.5" width="4.4" height="12.5" rx="2.2" fill="black" />
        </mask>
      </defs>
      <g className="ci-part ci-scrap">
        <rect x="20.5" y="13.5" width="7" height="7" rx="2.4" fill="currentColor" opacity="0.72" />
      </g>
      <g className="ci-part ci-lid">
        <rect x="17.5" y="5.5" width="13" height="7.5" rx="3.75" fill="currentColor" opacity="0.88" />
        <rect x="7" y="10.5" width="34" height="6.8" rx="3.4" fill="currentColor" />
      </g>
      <g className="ci-part ci-bin" mask={`url(#${maskId})`}>
        <path
          d="M11 19.5h26l-1.9 17.8c-.35 3.1-2.95 5.4-6.05 5.4H18.95c-3.1 0-5.7-2.3-6.05-5.4L11 19.5Z"
          fill="currentColor"
        />
      </g>
    </ChonkIcon>
  );
}
