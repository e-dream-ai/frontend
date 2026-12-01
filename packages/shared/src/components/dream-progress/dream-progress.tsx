import { useTranslation } from "react-i18next";
import { useDreamProgress } from "../../hooks/useDreamProgress";
import type { DreamJobProgress } from "../../types/job-progress.types";
import {
  isActiveProgress,
  type DreamProgressSource,
} from "../../utils/job-progress.util";
import { formatEta } from "../../utils/video.utils";
import {
  IndeterminateTrack,
  ProgressContent,
  ProgressLabel,
  ProgressOverlay,
  ProgressStage,
  ProgressPercent,
  ProgressEta,
} from "./dream-progress.styled";
import { LabeledProgressMeter } from "./labeled-progress-meter";

export function DreamProgress({ progress }: { progress?: DreamJobProgress }) {
  const { t } = useTranslation();
  if (!progress || !isActiveProgress(progress)) return null;

  const label = t(`components.dream_progress.${progress.stage}`);
  const percent =
    progress.progress == null ? null : Math.round(progress.progress);
  const eta = progress.countdown_ms;

  return (
    <ProgressContent>
      <ProgressLabel>
        <ProgressStage>{label}</ProgressStage>
        {percent !== null && <ProgressPercent>{percent}%</ProgressPercent>}
      </ProgressLabel>
      {percent === null ? (
        <IndeterminateTrack role="progressbar" aria-label={label}>
          <span />
        </IndeterminateTrack>
      ) : (
        <LabeledProgressMeter label={label} percent={percent} height="6px" />
      )}
      {eta != null && eta > 0 && (
        <ProgressEta>
          {t("components.dream_progress.eta", {
            time: formatEta(Math.ceil(eta / 1000)),
          })}
        </ProgressEta>
      )}
    </ProgressContent>
  );
}

export function DreamCardProgress({ dream }: { dream: DreamProgressSource }) {
  const progress = useDreamProgress(dream);
  return <DreamProgress progress={progress} />;
}

export function DreamProgressOverlay({
  dream,
}: {
  dream: DreamProgressSource;
}) {
  const progress = useDreamProgress(dream);
  if (!isActiveProgress(progress)) return null;
  return (
    <ProgressOverlay>
      <DreamProgress progress={progress} />
    </ProgressOverlay>
  );
}
