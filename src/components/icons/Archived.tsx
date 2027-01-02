import { ChonkIcon, useMaskId, type ChonkIconProps } from "./ChonkIcon";

export const ARCHIVED_DEFAULT_COLOR = "#8D5B4C";
export const ARCHIVED_DURATION_MS = 620;

export function Archived(props: ChonkIconProps): React.JSX.Element {
  const boxMaskId = useMaskId("box");
  const cardMaskId = useMaskId("card");
  return (
    <ChonkIcon
      {...props}
      iconName="archived"
      defaultLabel="Archived"
      defaultColor={ARCHIVED_DEFAULT_COLOR}
      durationMs={ARCHIVED_DURATION_MS}
    >
      <defs>
        <mask id={boxMaskId}>
          <rect x="0" y="0" width="48" height="48" fill="white" />
          <rect x="17.5" y="25.5" width="13" height="5.2" rx="2.6" fill="black" />
        </mask>
        <mask id={cardMaskId}>
          <rect x="0" y="0" width="48" height="48" fill="white" />
          <rect x="19" y="16.5" width="10" height="2.8" rx="1.4" fill="black" />
        </mask>
      </defs>
      <g className="ci-part ci-card" mask={`url(#${cardMaskId})`}>
        <rect x="15.5" y="12.5" width="17" height="12" rx="3.4" fill="currentColor" opacity="0.62" />
      </g>
      <g className="ci-part ci-arch-lid">
        <rect x="5" y="9.5" width="38" height="8.5" rx="4.25" fill="currentColor" />
      </g>
      <g className="ci-part ci-arch-box" mask={`url(#${boxMaskId})`}>
        <rect x="8" y="19.5" width="32" height="22.5" rx="6.2" fill="currentColor" opacity="0.92" />
      </g>
    </ChonkIcon>
  );
}
