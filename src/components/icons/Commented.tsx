import { useId } from "react";
import { ChonkIcon, type ChonkIconProps } from "./ChonkIcon";

export const COMMENTED_DEFAULT_COLOR = "#0F9D6B";
export const COMMENTED_DURATION_MS = 620;

export function Commented(props: ChonkIconProps): React.JSX.Element {
  const maskId = useId();
  return (
    <ChonkIcon
      {...props}
      iconName="commented"
      defaultLabel="Commented"
      defaultColor={COMMENTED_DEFAULT_COLOR}
      durationMs={COMMENTED_DURATION_MS}
    >
      <defs>
        <mask id={maskId}>
          <rect x="0" y="0" width="48" height="48" fill="white" />
          <circle className="ci-part ci-cdot ci-cdot--1" cx="16" cy="21" r="3.1" fill="black" />
          <circle className="ci-part ci-cdot ci-cdot--2" cx="24" cy="21" r="3.1" fill="black" />
          <circle className="ci-part ci-cdot ci-cdot--3" cx="32" cy="21" r="3.1" fill="black" />
        </mask>
      </defs>
      <g className="ci-part ci-bubble" mask={`url(#${maskId})`}>
        <path
          d="M14.5 7.2h19c5.25 0 9.5 4.25 9.5 9.5v8.6c0 5.25-4.25 9.5-9.5 9.5H20.8l-7.2 6.1c-1.8 1.5-4.6.2-4.6-2.15v-4.2C6.55 32.85 5 29.35 5 25.3v-8.6c0-5.25 4.25-9.5 9.5-9.5Z"
          fill="currentColor"
        />
      </g>
    </ChonkIcon>
  );
}
