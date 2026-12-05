import {
  AudioBuffer,
  AudioBufferSourceNode,
  AudioContext,
  AudioManager,
  GainNode,
} from 'react-native-audio-api';
import {
  ClickPlayer,
  DemoPlayback,
  DemoPlayer,
  DemoSound,
  ScheduledClicks,
  VolumeController,
} from '../port/audio';
import { Clock } from '../port/clock';
import { Scheduler } from '../port/scheduler';

const MILLISECONDS_PER_SECOND = 1000;
const PERCENT_DIVISOR = 100;

const BEEP_FREQUENCY_HZ = 1000;
const BEEP_DURATION_SEC = 0.05;
const BEEP_ATTACK_SEC = 0.002;
const BEEP_RELEASE_SEC = 0.01;
const BEEP_AMPLITUDE = 0.8;

/** クリックの予約から、最初のクリックが鳴るまでの時間 (秒) */
const CLICK_LEAD_IN_SEC = 0.5;
const DEMO_LEAD_IN_SEC = 0.1;

// 予約の処理が遅れても音が途切れないため、次の小節を 1 小節先に予約する
const DEMO_SCHEDULE_AHEAD_BAR_COUNT = 1;

type Engine = {
  readonly context: AudioContext;
  readonly gain: GainNode;
  readonly beep: AudioBuffer;
};

type ScheduledBeep = {
  readonly source: AudioBufferSourceNode;
  readonly startTimeSec: number;
};

function createBeep(context: AudioContext): AudioBuffer {
  const sampleRate = context.sampleRate;
  const length = Math.floor(sampleRate * BEEP_DURATION_SEC);
  const beep = context.createBuffer(1, length, sampleRate);
  const samples = beep.getChannelData(0);
  for (let index = 0; index < length; index += 1) {
    const attack = Math.min(1, index / (sampleRate * BEEP_ATTACK_SEC));
    const release = Math.min(
      1,
      (length - index) / (sampleRate * BEEP_RELEASE_SEC),
    );
    samples[index] =
      BEEP_AMPLITUDE *
      attack *
      release *
      Math.sin((2 * Math.PI * BEEP_FREQUENCY_HZ * index) / sampleRate);
  }
  return beep;
}

/** react-native-audio-api による、クリックとお手本の再生 */
export class ReactNativeAudioPlayer
  implements ClickPlayer, DemoPlayer, VolumeController
{
  private readonly clock: Clock;
  private readonly scheduler: Scheduler;
  private engine: Engine | null = null;
  private enginePromise: Promise<Engine> | null = null;
  private gainValue = 1;

  constructor(clock: Clock, scheduler: Scheduler) {
    this.clock = clock;
    this.scheduler = scheduler;
    // 消音スイッチがオンの iOS でもクリックとお手本を鳴らすため、再生用のカテゴリにする
    AudioManager.setSystemOptions({ ios: { category: 'playback' } });
  }

  setVolume(volumePercent: number): void {
    this.gainValue = volumePercent / PERCENT_DIVISOR;
    if (this.engine !== null) {
      this.engine.gain.gain.value = this.gainValue;
    }
  }

  async scheduleClicks(
    clickOffsetsMs: readonly number[],
  ): Promise<ScheduledClicks> {
    const engine = await this.prepareEngine();
    const contextNowSec = engine.context.currentTime;
    const clockNowMs = this.clock.nowMs();
    const firstClickSec = contextNowSec + CLICK_LEAD_IN_SEC;
    const beeps = clickOffsetsMs.map(offsetMs =>
      this.scheduleBeep(
        engine,
        firstClickSec + offsetMs / MILLISECONDS_PER_SECOND,
      ),
    );
    return {
      firstClickTimeMs:
        clockNowMs + CLICK_LEAD_IN_SEC * MILLISECONDS_PER_SECOND,
      stop: () => this.stopBeeps(engine, beeps),
    };
  }

  async startDemo(
    sounds: readonly DemoSound[],
    barLengthMs: number,
  ): Promise<DemoPlayback> {
    const engine = await this.prepareEngine();
    const barLengthSec = barLengthMs / MILLISECONDS_PER_SECOND;
    const firstBarSec = engine.context.currentTime + DEMO_LEAD_IN_SEC;
    const beeps: ScheduledBeep[] = [];
    let nextBarIndex = 0;
    let cancelTimer: (() => void) | null = null;
    let isStopped = false;

    const scheduleBar = (): void => {
      const barSec = firstBarSec + nextBarIndex * barLengthSec;
      const now = engine.context.currentTime;
      beeps.splice(
        0,
        beeps.length,
        ...beeps.filter(beep => beep.startTimeSec + BEEP_DURATION_SEC > now),
      );
      for (const sound of sounds) {
        beeps.push(
          this.scheduleBeep(
            engine,
            barSec + sound.offsetMs / MILLISECONDS_PER_SECOND,
          ),
        );
      }
      nextBarIndex += 1;
    };

    const keepScheduling = (): void => {
      const lastScheduledBarIndex = nextBarIndex - 1;
      const timerBarSec =
        firstBarSec +
        (lastScheduledBarIndex - DEMO_SCHEDULE_AHEAD_BAR_COUNT) * barLengthSec;
      cancelTimer = this.scheduler.runAfter(
        Math.max(
          0,
          (timerBarSec - engine.context.currentTime) * MILLISECONDS_PER_SECOND,
        ),
        () => {
          if (isStopped) {
            return;
          }
          scheduleBar();
          keepScheduling();
        },
      );
    };

    for (let count = 0; count <= DEMO_SCHEDULE_AHEAD_BAR_COUNT; count += 1) {
      scheduleBar();
    }
    keepScheduling();

    return {
      stop: () => {
        isStopped = true;
        cancelTimer?.();
        this.stopBeeps(engine, beeps);
      },
    };
  }

  private prepareEngine(): Promise<Engine> {
    if (this.enginePromise === null) {
      this.enginePromise = this.createEngine();
    }
    return this.enginePromise.then(async engine => {
      // バックグラウンドから戻った直後などは音の出力が止まっていることがあるため、予約の前に再開する
      await engine.context.resume();
      return engine;
    });
  }

  private async createEngine(): Promise<Engine> {
    const context = new AudioContext();
    const gain = context.createGain();
    gain.gain.value = this.gainValue;
    gain.connect(context.destination);
    this.engine = { context, gain, beep: createBeep(context) };
    return this.engine;
  }

  private scheduleBeep(engine: Engine, startTimeSec: number): ScheduledBeep {
    const source = engine.context.createBufferSource();
    source.buffer = engine.beep;
    source.connect(engine.gain);
    source.start(startTimeSec);
    return { source, startTimeSec };
  }

  private stopBeeps(engine: Engine, beeps: readonly ScheduledBeep[]): void {
    const now = engine.context.currentTime;
    for (const beep of beeps) {
      if (beep.startTimeSec + BEEP_DURATION_SEC > now) {
        beep.source.stop();
      }
    }
  }
}
