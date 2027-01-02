import { ChonkIcon, type ChonkIconProps } from "./ChonkIcon";

export const SEARCHED_DEFAULT_COLOR = "#4B63D6";
export const SEARCHED_DURATION_MS = 640;

export function Searched(props: ChonkIconProps): React.JSX.Element {
  return (
    <ChonkIcon
      {...props}
      iconName="searched"
      defaultLabel="Searched"
      defaultColor={SEARCHED_DEFAULT_COLOR}
      durationMs={SEARCHED_DURATION_MS}
    >
      <g className="ci-part ci-lens">
        <rect
          x="26.5"
          y="30.6"
          width="17.5"
          height="7.6"
          rx="3.8"
          transform="rotate(45 35.25 34.4)"
          fill="currentColor"
          opacity="0.86"
        />
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M20.5 6.5c-7.73 0-14 6.27-14 14s6.27 14 14 14 14-6.27 14-14-6.27-14-14-14Zm0 6.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15Z"
          fill="currentColor"
        />
        <g className="ci-part ci-glint">
          <path
            d="M16.44 19.41 A4.2 4.2 0 0 1 19.41 16.44"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>
        <g className="ci-part ci-search-spark">
          <path
            d="M20.5 16c.8 2.8 1.7 3.7 4.5 4.5-2.8.8-3.7 1.7-4.5 4.5-.8-2.8-1.7-3.7-4.5-4.5 2.8-.8 3.7-1.7 4.5-4.5Z"
            fill="currentColor"
          />
        </g>
      </g>
    </ChonkIcon>
  );
}
