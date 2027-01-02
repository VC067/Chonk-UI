import { useId } from "react";
import { ChonkIcon, type ChonkIconProps } from "./ChonkIcon";

export const LINKED_DEFAULT_COLOR = "#2A62B8";
export const LINKED_DURATION_MS = 600;

export function Linked(props: ChonkIconProps): React.JSX.Element {
  const maskId = useId();
  return (
    <ChonkIcon
      {...props}
      iconName="linked"
      defaultLabel="Linked"
      defaultColor={LINKED_DEFAULT_COLOR}
      durationMs={LINKED_DURATION_MS}
    >
      <defs>
        <mask id={maskId}>
          <rect x="0" y="0" width="48" height="48" fill="white" />
          <g className="ci-part ci-link-tr">
            <g transform="rotate(-45 30 18)">
              <rect x="16" y="8" width="28" height="20" rx="10" fill="white" />
              <rect x="18.2" y="10.2" width="23.6" height="15.6" rx="7.8" fill="black" />
              <rect x="23" y="14.5" width="14" height="7" rx="3.5" fill="white" />
            </g>
          </g>
        </mask>
      </defs>
      <g className="ci-part ci-link-bl" mask={`url(#${maskId})`}>
        <g transform="rotate(-45 18 30)">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M15.5 22.2h5a7.8 7.8 0 0 1 0 15.6h-5a7.8 7.8 0 0 1 0-15.6Zm0 5.3a2.5 2.5 0 0 0 0 5h5a2.5 2.5 0 0 0 0-5h-5Z"
            fill="currentColor"
            opacity="0.86"
          />
        </g>
      </g>
      <g className="ci-part ci-link-tr">
        <g transform="rotate(-45 30 18)">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M27.5 10.2h5a7.8 7.8 0 0 1 0 15.6h-5a7.8 7.8 0 0 1 0-15.6Zm0 5.3a2.5 2.5 0 0 0 0 5h5a2.5 2.5 0 0 0 0-5h-5Z"
            fill="currentColor"
          />
        </g>
      </g>
    </ChonkIcon>
  );
}
