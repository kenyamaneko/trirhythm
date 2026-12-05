import { fireEvent, screen, within } from '@testing-library/react-native';
import { defineCase } from '../test/defineCase';
import { pressButton, selectChart, setBpm } from '../test/performanceHelpers';
import { renderApp } from '../test/renderApp';

type Hand = '左手' | '右手';

async function openHandDropdown(hand: Hand): Promise<void> {
  await fireEvent.press(screen.getByRole('combobox', { name: hand }));
}

function optionNames(): string[] {
  return screen
    .getAllByRole('menuitem')
    .map(item => String(item.props.accessibilityLabel));
}

function expectSelectedChart(hand: Hand, name: string): void {
  expect(
    screen.getByRole('combobox', { name: hand, value: { text: name } }),
  ).toBeOnTheScreen();
}

type OptionsRow = {
  readonly hand: Hand;
  readonly options: readonly string[];
  readonly isSwapped: boolean;
};

const EVEN_OPTIONS = ['4分音符', '8分音符', '8分音符（休符あり）'];
const TRIPLET_OPTIONS = ['1拍3連', '2拍3連', '1拍3連（休符あり）'];

function formatOptions(options: readonly string[]): string {
  return options.map(option => `「${option}」`).join('');
}

const OPTIONS_ROWS: readonly OptionsRow[] = [
  { hand: '左手', options: EVEN_OPTIONS, isSwapped: false },
  { hand: '右手', options: TRIPLET_OPTIONS, isSwapped: false },
  { hand: '左手', options: TRIPLET_OPTIONS, isSwapped: true },
  { hand: '右手', options: EVEN_OPTIONS, isSwapped: true },
];

const OPTIONS_CASE_NAMES = {
  false: { 左手: '左手の譜面の選択肢', 右手: '右手の譜面の選択肢' },
  true: {
    左手: '入れ替え後の左手の譜面の選択肢',
    右手: '入れ替え後の右手の譜面の選択肢',
  },
} as const;

OPTIONS_ROWS.forEach(row => {
  describe(`[本体:練習パターン]${
    OPTIONS_CASE_NAMES[`${row.isSwapped}`][row.hand]
  }`, () => {
    const openStep = `メニュー画面で${row.hand}のドロップダウンを開く`;
    const when: [string, ...string[]] = row.isSwapped
      ? ['メニュー画面で「左右を入れ替え」ボタンを押す', openStep]
      : [openStep];
    defineCase(
      {
        種別: '部品間結合テスト',
        正常異常: '正常系',
        steps: [
          {
            Given: '左がイーブン、右が3連の割り当てのとき',
            When: when,
            Then: `メニュー画面の${row.hand}のドロップダウンに、${formatOptions(
              row.options,
            )}の3つが表示される`,
          },
        ],
      },
      async () => {
        await renderApp({ correctionOffsetMs: 0 });
        if (row.isSwapped) {
          await pressButton('左右を入れ替え');
        }
        await openHandDropdown(row.hand);
        expect(optionNames()).toEqual(row.options);
      },
    );
  });
});

describe('[本体:練習パターン]入れ替え後に選んでいる譜面', () => {
  const given =
    '左がイーブン、右が3連の割り当てで、練習パターンが、イーブン側が 8分音符、3連側が 2拍3連のとき';

  async function swapWithEighthNoteAndTwoBeatTriplet() {
    await renderApp({ correctionOffsetMs: 0 });
    await selectChart('左手', '8分音符');
    await selectChart('右手', '2拍3連');
    await pressButton('左右を入れ替え');
  }

  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: given,
          When: ['メニュー画面で「左右を入れ替え」ボタンを押す'],
          Then: 'メニュー画面の左手のドロップダウンで選んでいる譜面は「2拍3連」になる',
        },
      ],
    },
    async () => {
      await swapWithEighthNoteAndTwoBeatTriplet();
      expectSelectedChart('左手', '2拍3連');
    },
  );

  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: given,
          When: ['メニュー画面で「左右を入れ替え」ボタンを押す'],
          Then: 'メニュー画面の右手のドロップダウンで選んでいる譜面は「8分音符」になる',
        },
      ],
    },
    async () => {
      await swapWithEighthNoteAndTwoBeatTriplet();
      expectSelectedChart('右手', '8分音符');
    },
  );
});

describe('[本体:練習パターン]選んだ譜面のプレイ画面への反映', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            '左がイーブン、右が3連の割り当てで、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: [
            'メニュー画面で左手のドロップダウンから「8分音符」を選ぶ',
            'メニュー画面で「はじめる」ボタンを押す',
          ],
          Then: 'プレイ画面のイーブン側のタップパッドの各拍に、黒丸が 2 つずつ並ぶ',
        },
      ],
    },
    async () => {
      await renderApp({ correctionOffsetMs: 0 });
      await selectChart('左手', '8分音符');
      await pressButton('はじめる');
      const pad = within(
        screen.getByRole('button', { name: 'イーブン（左）' }),
      );
      expect(pad.getAllByLabelText('タップする位置')).toHaveLength(8);
    },
  );
});

describe('[本体:練習パターン]選んだ譜面のお手本への反映', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            'BPM が 100 で、左がイーブン、右が3連の割り当てで、練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: [
            'メニュー画面で左手のドロップダウンから「8分音符」を選ぶ',
            'メニュー画面で「はじめる」ボタンを押す',
            'プレイ画面でお手本の再生ボタンを押す',
          ],
          Then: 'お手本のイーブン側の音は、300ms間隔で鳴る',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp({ correctionOffsetMs: 0 });
      await setBpm(100);
      await selectChart('左手', '8分音符');
      await pressButton('はじめる');
      await pressButton('お手本を再生');
      const evenOffsets = ports.demoPlayer.sounds
        .filter(sound => sound.part === 'evenPart')
        .map(sound => sound.offsetMs)
        .sort((a, b) => a - b);
      expect(evenOffsets).toEqual([0, 300, 600, 900, 1200, 1500, 1800, 2100]);
    },
  );
});
