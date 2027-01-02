import { ChonkIcon, useMaskId, type ChonkIconProps } from "./ChonkIcon";

export const TAGGED_DEFAULT_COLOR = "#EC6F2E";
export const TAGGED_DURATION_MS = 640;

export function Tagged(props: ChonkIconProps): React.JSX.Element {
  const maskId = useMaskId();
  return (
    <ChonkIcon
      {...props}
      iconName="tagged"
      defaultLabel="Tagged"
      defaultColor={TAGGED_DEFAULT_COLOR}
      durationMs={TAGGED_DURATION_MS}
    >
      <defs>
        <mask id={maskId}>
          <rect x="0" y="0" width="48" height="48" fill="white" />
          <circle cx="17.2" cy="17.2" r="4.0" fill="black" />
          <rect
            x="23.2"
            y="24.2"
            width="10.2"
            height="3.4"
            rx="1.7"
            transform="rotate(45 28.3 25.9)"
            fill="black"
          />
        </mask>
      </defs>
      <g className="ci-part ci-tag-spark">
        <path
          d="M38.5 6.8c.65 2.1 1.35 2.8 3.5 3.5-2.15.7-2.85 1.4-3.5 3.5-.65-2.1-1.35-2.8-3.5-3.5 2.15-.7 2.85-1.4 3.5-3.5Z"
          fill="currentColor"
        />
      </g>
      <g className="ci-part ci-tag">
        <rect
          x="3.6"
          y="8.4"
          width="13.2"
          height="3.4"
          rx="1.7"
          transform="rotate(45 10.2 10.1)"
          fill="currentColor"
          opacity="0.72"
        />
        <g mask={`url(#${maskId})`}>
          <path
            d="M7.2 13.4A6.2 6.2 0 0 1 13.4 7.2h8.1c1.7 0 3.3.68 4.5 1.88l13.9 13.9a5.8 5.8 0 0 1 0 8.2L31.18 39.9a5.8 5.8 0 0 1-8.2 0L9.08 26A6.35 6.35 0 0 1 7.2 21.5v-8.1Z"
            fill="currentColor"
          />
        </g>
      </g>
    </ChonkIcon>
  );
}
