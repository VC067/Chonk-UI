import { ChonkIcon, type ChonkIconProps } from "./ChonkIcon";

export const PAUSED_DEFAULT_COLOR = "#7048C8";
export const PAUSED_DURATION_MS = 580;

export function Paused(props: ChonkIconProps): React.JSX.Element {
  return (
    <ChonkIcon
      {...props}
      iconName="paused"
      defaultLabel="Paused"
      defaultColor={PAUSED_DEFAULT_COLOR}
      durationMs={PAUSED_DURATION_MS}
    >
      <g className="ci-part ci-pbar ci-pbar--left">
        <rect x="10.2" y="7.5" width="10.6" height="33" rx="5.3" fill="currentColor" />
      </g>
      <g className="ci-part ci-pbar ci-pbar--right">
        <rect x="27.2" y="7.5" width="10.6" height="33" rx="5.3" fill="currentColor" opacity="0.82" />
      </g>
    </ChonkIcon>
  );
}
