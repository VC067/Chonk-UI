import { ChonkIcon, useMaskId, type ChonkIconProps } from "./ChonkIcon";

export const COPIED_DEFAULT_COLOR = "#0D9488";
export const COPIED_DURATION_MS = 480;

export function Copied(props: ChonkIconProps): React.JSX.Element {
  const backMaskId = useMaskId("back");
  const frontMaskId = useMaskId("front");
  return (
    <ChonkIcon
      {...props}
      iconName="copied"
      defaultLabel="Copied"
      defaultColor={COPIED_DEFAULT_COLOR}
      durationMs={COPIED_DURATION_MS}
    >
      <defs>
        <mask id={backMaskId}>
          <rect x="0" y="0" width="48" height="48" fill="white" />
          <g className="ci-part ci-sheet-front-cut">
            <rect x="13.8" y="4.3" width="29.4" height="33.9" rx="8.4" fill="black" />
          </g>
        </mask>
        <mask id={frontMaskId}>
          <rect x="0" y="0" width="48" height="48" fill="white" />
          <rect
            className="ci-part ci-line ci-line--1"
            x="21.5"
            y="15"
            width="14"
            height="4.4"
            rx="2.2"
            fill="black"
          />
          <rect
            className="ci-part ci-line ci-line--2"
            x="21.5"
            y="23"
            width="9.5"
            height="4.4"
            rx="2.2"
            fill="black"
          />
        </mask>
      </defs>
      {/* Static masked wrapper keeps front-sheet cutout aligned in viewBox space */}
      <g mask={`url(#${backMaskId})`}>
        <g className="ci-part ci-sheet-back">
          <rect x="6" y="13" width="24" height="29" rx="6.5" fill="currentColor" opacity="0.48" />
        </g>
      </g>
      <g className="ci-part ci-sheet-front" mask={`url(#${frontMaskId})`}>
        <rect x="16" y="6.5" width="25" height="29.5" rx="6.5" fill="currentColor" />
      </g>
    </ChonkIcon>
  );
}
