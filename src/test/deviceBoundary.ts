import { jest } from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Linking } from 'react-native';
import * as audioApi from 'react-native-audio-api';
import {
  AudioScheduledSourceNode,
  BaseAudioContext,
} from 'react-native-audio-api';
import { AsyncStorageStorage } from '../adapter/asyncStorageStorage';
import { ReactNativeAudioPlayer } from '../adapter/reactNativeAudioPlayer';
import { ReactNativeLinkOpener } from '../adapter/reactNativeLinkOpener';
import { EMPTY_HIGH_SCORES } from '../domain/highScore/highScore';
import { Ports } from '../port/ports';
import {
  FakeAppLifecycle,
  FakeBackNavigation,
  FakeTimeline,
} from './fakePorts';

// 同梱のモックには、音声のアダプターを作るときに呼ばれる `setSystemOptions` が無いため、何もしない関数を足す
jest.mock('react-native-audio-api', () => {
  const audioApiMock = require('react-native-audio-api/mock');
  audioApiMock.AudioManager.setSystemOptions = () => {};
  return audioApiMock;
});

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest'),
);

const MS_PER_SECOND = 1000;
const UNREADABLE_CONTENT = '読み取れない内容';
const STORAGE_KEYS = {
  correctionOffset: 'trirhythm.correctionOffsetMs',
  highScores: 'trirhythm.highScores',
  volume: 'trirhythm.volumePercent',
} as const;

/** 端末との境界が失敗したときのエラー */
const BOUNDARY_FAILURE = new Error('端末との境界の操作に失敗した');

/**
 * 端末の保存・音声・ページを開く機能との境界をモックにした、アプリの `Ports` 一式。
 * 画面からその境界までは、アプリの実物を使う
 */
export class DeviceBoundary {
  readonly clock: FakeTimeline;
  readonly scheduler: FakeTimeline;
  readonly ports: Ports;
  private readonly startedTimesMs: number[] = [];
  private readonly openedUrls: string[] = [];
  private audioContextSpy: { mockRestore(): void } | null = null;

  constructor() {
    const timeline = new FakeTimeline();
    this.clock = timeline;
    this.scheduler = timeline;

    // 同梱のモックの現在時刻は 0 から動かないため、テストが進める時刻に合わせる
    jest
      .spyOn(BaseAudioContext.prototype, 'currentTime', 'get')
      .mockReset()
      .mockImplementation(() => timeline.nowMs() / MS_PER_SECOND);
    // 鳴らし始めた時刻を、アプリの外から確かめるため、成功した分だけ記録する
    jest
      .spyOn(AudioScheduledSourceNode.prototype, 'start')
      .mockReset()
      .mockImplementation((when = 0) => {
        this.startedTimesMs.push(when * MS_PER_SECOND);
      });
    jest
      .spyOn(Linking, 'openURL')
      .mockReset()
      .mockImplementation(async url => {
        this.openedUrls.push(url);
        return true;
      });

    const audioPlayer = new ReactNativeAudioPlayer(timeline, timeline);
    const storage = new AsyncStorageStorage();
    this.ports = {
      clock: timeline,
      scheduler: timeline,
      clickPlayer: audioPlayer,
      demoPlayer: audioPlayer,
      volumeController: audioPlayer,
      correctionOffsetStore: storage,
      highScoreStore: storage,
      volumeStore: storage,
      appLifecycle: new FakeAppLifecycle(),
      backNavigation: new FakeBackNavigation(),
      linkOpener: new ReactNativeLinkOpener(),
    };
  }

  /** 現在の時刻以降に鳴らし始めるクリックの時刻 (ms)。時刻の順 */
  get upcomingClickTimesMs(): readonly number[] {
    return this.startedTimesMs
      .filter(timeMs => timeMs >= this.clock.nowMs())
      .sort((a, b) => a - b);
  }

  /** 端末で開かれたページの URL。開けなかったものは含まない。古い順 */
  get openedPageUrls(): readonly string[] {
    return [...this.openedUrls];
  }

  /** 端末へのハイスコアの保存を、最初の 1 回だけ失敗させる */
  failFirstHighScoreSave(): void {
    failFirstSaveOf(STORAGE_KEYS.highScores);
  }

  /** 端末への音量の保存を、最初の 1 回だけ失敗させる */
  failFirstVolumeSave(): void {
    failFirstSaveOf(STORAGE_KEYS.volume);
  }

  /** 端末への補正値の保存を、最初の 1 回だけ失敗させる */
  failFirstCorrectionOffsetSave(): void {
    failFirstSaveOf(STORAGE_KEYS.correctionOffset);
  }

  /** `close` を呼ぶまで、音声を初期化できなくする */
  failAudioInitialization(): void {
    this.audioContextSpy = jest
      .spyOn(audioApi, 'AudioContext')
      .mockImplementation(() => {
        throw BOUNDARY_FAILURE;
      });
  }

  /** 音声は初期化できるが、最初の 1 回だけ音を鳴らせなくする */
  failFirstSoundPlayback(): void {
    jest
      .spyOn(AudioScheduledSourceNode.prototype, 'start')
      .mockImplementationOnce(() => {
        throw BOUNDARY_FAILURE;
      });
  }

  /** 端末でページを開くことを、最初の 1 回だけ失敗させる */
  failFirstPageOpen(): void {
    jest.spyOn(Linking, 'openURL').mockRejectedValueOnce(BOUNDARY_FAILURE);
  }

  /** アプリの終了で端末が元に戻る部分 (音声の初期化の失敗) を、元に戻す */
  close(): void {
    this.audioContextSpy?.mockRestore();
  }
}

function failFirstSaveOf(key: string): void {
  const saveItem = AsyncStorage.setItem.bind(AsyncStorage);
  let hasFailed = false;
  jest
    .spyOn(AsyncStorage, 'setItem')
    .mockImplementation(async (savedKey, value) => {
      if (savedKey === key && !hasFailed) {
        hasFailed = true;
        throw BOUNDARY_FAILURE;
      }
      await saveItem(savedKey, value);
    });
}

/** 端末に保存された音量・補正値・ハイスコアを、読み取れない内容にする */
export async function corruptSavedData(): Promise<void> {
  const storage = new AsyncStorageStorage();
  await storage.saveCorrectionOffset(0);
  await storage.saveHighScores(EMPTY_HIGH_SCORES);
  await storage.saveVolumePercent(0);
  const keys = await AsyncStorage.getAllKeys();
  await Promise.all(
    keys.map(key => AsyncStorage.setItem(key, UNREADABLE_CONTENT)),
  );
}

/** テストごとに、端末の保存内容を空にする。テストファイルの先頭で呼ぶ */
export function setUpDeviceStorage(): void {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });
}
