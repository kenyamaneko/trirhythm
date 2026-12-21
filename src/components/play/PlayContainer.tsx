import { useEffect, useMemo, useState } from 'react';
import { Part } from '../../domain/practicePattern/chart';
import {
  PadPreview,
  createPadPreview,
} from '../../domain/practicePattern/padPreview';
import { getPracticePattern } from '../../domain/practicePattern/practicePatterns';
import { useBackRequest } from '../../hooks/useBackRequest';
import { useObservable } from '../../hooks/useObservable';
import { useAppEnvironment } from '../../state/appEnvironment';
import { PlayResult, PlaySessionParams } from '../../usecase/playSession';
import { PlayScreen } from './PlayScreen';

type PlayContainerProps = {
  params: PlaySessionParams;
  /** 演奏を始める前に、戻る操作でメニューへ戻るとき */
  onBack: () => void;
  onFinished: (result: PlayResult) => void;
  /** 演奏中にアプリがバックグラウンドに移り、演奏を中断したとき */
  onInterrupted: () => void;
};

export function PlayContainer({
  params,
  onBack,
  onFinished,
  onInterrupted,
}: PlayContainerProps) {
  const { usecases, appLifecycle, reportFailure, reportSuccess } =
    useAppEnvironment();
  const [session] = useState(() =>
    usecases.createPlaySession(params, {
      onFinished,
      onFailed: error => reportFailure('finishPlay', error),
    }),
  );
  const [demo] = useState(() => usecases.createDemoController());
  const sessionState = useObservable(session);
  const pattern = getPracticePattern(params.practicePatternId);
  const [isDemoPlaying, setIsDemoPlaying] = useState(false);
  const previews = useMemo<Record<Part, PadPreview>>(
    () => ({
      evenPart: createPadPreview(pattern.evenChart),
      tripletPart: createPadPreview(pattern.tripletChart),
    }),
    [pattern],
  );

  useEffect(
    () => () => {
      session.cancel();
      demo.stop();
    },
    [session, demo],
  );

  useEffect(
    () =>
      appLifecycle.onEnteredBackground(() => {
        if (session.getValue().phase === 'inProgress') {
          onInterrupted();
        }
      }),
    [appLifecycle, session, onInterrupted],
  );

  useBackRequest(() => {
    if (session.getValue().phase === 'ready') {
      onBack();
    }
    return true;
  });

  return (
    <PlayScreen
      padAssignment={params.padAssignment}
      previews={previews}
      sessionState={sessionState}
      onBack={onBack}
      isDemoPlaying={isDemoPlaying}
      onPlayDemo={() => {
        setIsDemoPlaying(true);
        demo.start(pattern, params.bpm).then(
          () => reportSuccess('startDemo'),
          error => {
            setIsDemoPlaying(false);
            reportFailure('startDemo', error);
          },
        );
      }}
      onStopDemo={() => {
        setIsDemoPlaying(false);
        demo.stop();
      }}
      onStart={() => {
        setIsDemoPlaying(false);
        demo.stop();
        session.start().then(
          () => reportSuccess('startPlay'),
          error => reportFailure('startPlay', error),
        );
      }}
      onTap={session.recordTap}
    />
  );
}
