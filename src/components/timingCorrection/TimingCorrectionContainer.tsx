import { useEffect, useState } from 'react';
import { useBackRequest } from '../../hooks/useBackRequest';
import { useObservable } from '../../hooks/useObservable';
import { useAppEnvironment } from '../../state/appEnvironment';
import { TimingCorrectionScreen } from './TimingCorrectionScreen';

type TimingCorrectionContainerProps = {
  /** 初回起動のとき false。戻るボタンと、端末の戻る操作を受け付けない */
  canGoBack: boolean;
  onBack: () => void;
  /** @param correctionOffsetMs 保存した補正値 (ms) */
  onSaved: (correctionOffsetMs: number) => void;
};

export function TimingCorrectionContainer({
  canGoBack,
  onBack,
  onSaved,
}: TimingCorrectionContainerProps) {
  const { usecases, reportFailure, reportSuccess } = useAppEnvironment();
  const [session] = useState(() => usecases.createTimingCorrectionSession());
  const state = useObservable(session);

  useEffect(() => () => session.cancel(), [session]);

  useBackRequest(() => {
    if (canGoBack) {
      onBack();
    }
    return canGoBack;
  });

  return (
    <TimingCorrectionScreen
      state={state}
      canGoBack={canGoBack}
      onBack={onBack}
      onStartMeasurement={() => {
        session.startMeasurement().then(
          () => reportSuccess('startMeasurement'),
          error => reportFailure('startMeasurement', error),
        );
      }}
      onTap={session.recordTap}
      onDiscardMeasurement={session.discardMeasurement}
      onSave={() => {
        session.saveCorrection().then(
          savedCorrectionOffsetMs => {
            reportSuccess('saveCorrection');
            onSaved(savedCorrectionOffsetMs);
          },
          error => reportFailure('saveCorrection', error),
        );
      }}
    />
  );
}
