import { ProgressMeter } from "./dream-progress.styled";

export const LabeledProgressMeter: React.FC<{
  label: string;
  percent: number;
  height: string;
}> = ({ label, percent, height }) => (
  <div
    role="progressbar"
    aria-label={label}
    aria-valuemin={0}
    aria-valuemax={100}
    aria-valuenow={percent}
  >
    <div aria-hidden="true">
      <ProgressMeter
        completed={percent}
        height={height}
        borderRadius="4px"
        isLabelVisible={false}
      />
    </div>
  </div>
);
