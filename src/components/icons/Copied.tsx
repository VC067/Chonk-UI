import { useId } from "react";
import { ChonkIcon, type ChonkIconProps } from "./ChonkIcon";

export const COPIED_DEFAULT_COLOR = "#0D9488";
export const COPIED_DURATION_MS = 580;

export function Copied(props: ChonkIconProps): React.JSX.Element {
  const maskId = useId();
  return (
    <ChonkIcon
      {...props}
      iconName="copied"
      defaultLabel="Copied"
      defaultColor={COPIED_DEFAULT_COLOR}
      durationMs={COPIED_DURATION_MS}
    >
      <defs>
        <mask id={maskId}>
          <rect x="0" y="0" width="48" height="48" fill="white" />
          <rect x="13" y="4" width="29" height="34" rx="8.5" fill="black" />
        </mask>
      </defs>
      <g className="ci-part ci-sheet-back" mask={`url(#${maskId})`}>
        <rect x="6" y="13" width="24" height="29" rx="6.5" fill="currentColor" opacity="0.48" />
      </g>
      <g className="ci-part ci-sheet-front">
        <rect x="16" y="6.5" width="25" height="29.5" rx="6.5" fill="currentColor" />
        <rect
          className="ci-part ci-line ci-line--1"
          x="21.5"
          y="15"
          width="14"
          height="4.4"
          rx="2.2"
          fill="var(--ci-inner)"
        />
        <rect
          className="ci-part ci-line ci-line--2"
          x="21.5"
          y="23"
          width="9.5"
          height="4.4"
          rx="2.2"
          fill="var(--ci-inner)"
        />
      </g>
    </ChonkIcon>
  );
}
