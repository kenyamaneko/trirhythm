import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Colors, FONT_SIZES, SPACING } from '../constants/theme';
import { useThemedStyles } from '../hooks/useThemedStyles';
import { HighScores } from '../domain/highScore/highScore';
import { useBackRequest } from '../hooks/useBackRequest';
import { Ports } from '../port/ports';
import {
  AppEnvironment,
  AppEnvironmentProvider,
  Operation,
  useAppEnvironment,
} from '../state/appEnvironment';
import { Screen } from '../state/screen';
import { createAppUsecases } from '../usecase/appUsecases';
import {
  MenuState,
  createInitialMenuState,
  decreaseMenuBpm,
  increaseMenuBpm,
  selectMenuBpmBand,
  getSelectedPracticePattern,
  selectChart,
  swapMenuPadAssignment,
} from '../usecase/menu';
import { StartupData } from '../usecase/startup';
import { assertNever } from '../utils/assertNever';
import { AppText } from './common/AppText';
import { MenuScreen } from './menu/MenuScreen';
import { PlayContainer } from './play/PlayContainer';
import { ResultScreen } from './result/ResultScreen';
import { SettingsScreen } from './settings/SettingsScreen';
import { TimingCorrectionContainer } from './timingCorrection/TimingCorrectionContainer';

const FAILURE_MESSAGE =
  'うまくいきませんでした。もう一度お試しください。それでも直らないときは、アプリを開き直してください';

type AppRootProps = {
  ports: Ports;
  /** アプリのバージョン (例: 1.0.0)。設定画面に表示する */
  appVersion: string;
};

/** アプリの画面全体。端末の保存データを読み込み、画面を切り替える */
export function AppRoot({ ports, appVersion }: AppRootProps) {
  const styles = useThemedStyles(createStyles);
  const [startupData, setStartupData] = useState<StartupData | null>(null);
  const [failedOperations, setFailedOperations] = useState<
    readonly Operation[]
  >([]);

  const reportFailure = useCallback((operation: Operation, error: unknown) => {
    console.error('操作に失敗しました', { operation, error });
    setFailedOperations(current =>
      current.includes(operation) ? current : [...current, operation],
    );
  }, []);

  const reportSuccess = useCallback((operation: Operation) => {
    setFailedOperations(current =>
      current.includes(operation)
        ? current.filter(failed => failed !== operation)
        : current,
    );
  }, []);

  const environment = useMemo<AppEnvironment>(
    () => ({
      usecases: createAppUsecases(ports),
      appLifecycle: ports.appLifecycle,
      backNavigation: ports.backNavigation,
      reportFailure,
      reportSuccess,
    }),
    [ports, reportFailure, reportSuccess],
  );

  useEffect(() => {
    environment.usecases
      .loadStartupData()
      .then(setStartupData)
      .catch(error => reportFailure('loadStartupData', error));
  }, [environment, reportFailure]);

  return (
    <AppEnvironmentProvider value={environment}>
      <View style={styles.root}>
        {startupData === null ? null : (
          <AppScreens startupData={startupData} appVersion={appVersion} />
        )}
        {failedOperations.length > 0 ? (
          <Pressable
            accessibilityRole="alert"
            onPress={() => setFailedOperations([])}
            style={styles.failure}
          >
            <AppText style={styles.failureText}>{FAILURE_MESSAGE}</AppText>
          </Pressable>
        ) : null}
      </View>
    </AppEnvironmentProvider>
  );
}

type AppScreensProps = {
  startupData: StartupData;
  appVersion: string;
};

function AppScreens({ startupData, appVersion }: AppScreensProps) {
  const { usecases, reportFailure, reportSuccess } = useAppEnvironment();
  const [screen, setScreen] = useState<Screen>(
    startupData.correctionOffsetMs === null
      ? { name: 'timingCorrection', origin: 'firstLaunch' }
      : { name: 'menu' },
  );
  const [menuState, setMenuState] = useState<MenuState>(() =>
    createInitialMenuState(),
  );
  const [highScores, setHighScores] = useState<HighScores>(
    startupData.highScores,
  );
  const [correctionOffsetMs, setCorrectionOffsetMs] = useState<number | null>(
    startupData.correctionOffsetMs,
  );
  const [volumePercent, setVolumePercent] = useState(startupData.volumePercent);

  const showMenu = useCallback(() => setScreen({ name: 'menu' }), []);
  const showSettings = useCallback(() => setScreen({ name: 'settings' }), []);

  function swapPadAssignment(): void {
    const next = swapMenuPadAssignment(menuState);
    setMenuState(next);
  }

  function changeVolume(nextVolumePercent: number): void {
    setVolumePercent(nextVolumePercent);
    usecases.changeVolume(nextVolumePercent).then(
      () => reportSuccess('changeVolume'),
      error => reportFailure('changeVolume', error),
    );
  }

  switch (screen.name) {
    case 'timingCorrection':
      return (
        <TimingCorrectionContainer
          canGoBack={screen.origin === 'settings'}
          onBack={showSettings}
          onSaved={savedCorrectionOffsetMs => {
            setCorrectionOffsetMs(savedCorrectionOffsetMs);
            setScreen(
              screen.origin === 'settings'
                ? { name: 'settings' }
                : { name: 'menu' },
            );
          }}
        />
      );
    case 'menu':
      return (
        <MenuScreen
          state={menuState}
          highScores={highScores}
          onOpenSettings={showSettings}
          onSelectChart={chartId =>
            setMenuState(selectChart(menuState, chartId))
          }
          onSelectBpmBand={bpmBand =>
            setMenuState(selectMenuBpmBand(menuState, bpmBand))
          }
          onIncreaseBpm={() => setMenuState(increaseMenuBpm(menuState))}
          onDecreaseBpm={() => setMenuState(decreaseMenuBpm(menuState))}
          onSwapPadAssignment={swapPadAssignment}
          onStart={() =>
            setScreen({
              name: 'play',
              params: {
                practicePatternId: getSelectedPracticePattern(menuState).id,
                bpm: menuState.bpm,
                padAssignment: menuState.padAssignment,
              },
            })
          }
        />
      );
    case 'settings':
      return (
        <SettingsScreenContainer
          volumePercent={volumePercent}
          correctionOffsetMs={correctionOffsetMs}
          appVersion={appVersion}
          onBack={showMenu}
          onChangeVolume={changeVolume}
          onOpenTimingCorrection={() =>
            setScreen({ name: 'timingCorrection', origin: 'settings' })
          }
        />
      );
    case 'play':
      return (
        <PlayContainer
          params={screen.params}
          onBack={showMenu}
          onFinished={result => {
            reportSuccess('finishPlay');
            setHighScores(result.highScores);
            setScreen({ name: 'result', result });
          }}
          onInterrupted={showMenu}
        />
      );
    case 'result':
      return (
        <ResultScreen
          result={screen.result}
          onBackToMenu={showMenu}
          onRetry={() =>
            setScreen({
              name: 'play',
              params: {
                practicePatternId: screen.result.practicePatternId,
                bpm: screen.result.bpm,
                padAssignment: screen.result.padAssignment,
              },
            })
          }
        />
      );
    default:
      return assertNever(screen);
  }
}

type SettingsScreenContainerProps = {
  volumePercent: number;
  correctionOffsetMs: number | null;
  appVersion: string;
  onBack: () => void;
  onChangeVolume: (volumePercent: number) => void;
  onOpenTimingCorrection: () => void;
};

function SettingsScreenContainer({
  volumePercent,
  correctionOffsetMs,
  appVersion,
  onBack,
  onChangeVolume,
  onOpenTimingCorrection,
}: SettingsScreenContainerProps) {
  const { usecases, reportFailure, reportSuccess } = useAppEnvironment();
  useBackRequest(() => {
    onBack();
    return true;
  });
  if (correctionOffsetMs === null) {
    throw new Error('補正値が保存されていない状態で設定画面を開けません');
  }
  return (
    <SettingsScreen
      volumePercent={volumePercent}
      correctionOffsetMs={correctionOffsetMs}
      appVersion={appVersion}
      onBack={onBack}
      onChangeVolume={onChangeVolume}
      onOpenTimingCorrection={onOpenTimingCorrection}
      onOpenLink={url => {
        usecases.openLink(url).then(
          () => reportSuccess('openLink'),
          error => reportFailure('openLink', error),
        );
      }}
    />
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    failure: {
      position: 'absolute',
      left: SPACING.large,
      right: SPACING.large,
      bottom: SPACING.small,
      padding: SPACING.medium,
      borderRadius: 8,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.notice,
    },
    failureText: { fontSize: FONT_SIZES.body, color: colors.notice },
  });
