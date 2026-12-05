import { fireEvent, screen } from '@testing-library/react-native';
import { defineCase } from '../test/defineCase';
import { selectChart } from '../test/performanceHelpers';
import { renderApp } from '../test/renderApp';

function selectableMenuItemNames(): string[] {
  return screen
    .getAllByRole('menuitem')
    .filter(item => item.props.accessibilityState?.disabled !== true)
    .map(item => String(item.props.accessibilityLabel));
}

async function selectFromDropdown(heading: string, option: string) {
  await fireEvent.press(screen.getByRole('combobox', { name: heading }));
  await fireEvent.press(screen.getByRole('menuitem', { name: option }));
}

async function reachBpm(route: {
  bpmBand: string;
  increaseCount: number;
  bpm: string;
}) {
  await selectFromDropdown('BPM帯', route.bpmBand);
  for (let count = 0; count < route.increaseCount; count += 1) {
    await fireEvent.press(screen.getByRole('button', { name: '＋' }));
  }
  expect(screen.getByText(route.bpm)).toBeOnTheScreen();
}

describe('[本体:BPM]BPMの増減', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: 'BPM が 120 のとき',
          When: ['メニュー画面で BPM の「＋」ボタンを押す'],
          Then: 'メニュー画面の現在のBPM表示は 121 になる',
        },
      ],
    },
    async () => {
      await renderApp({ correctionOffsetMs: 0 });
      await reachBpm({
        bpmBand: 'Allegro（120〜149）',
        increaseCount: 0,
        bpm: '120',
      });
      await fireEvent.press(screen.getByRole('button', { name: '＋' }));
      expect(screen.getByText('121')).toBeOnTheScreen();
    },
  );
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: 'BPM が 120 のとき',
          When: ['メニュー画面で BPM の「−」ボタンを押す'],
          Then: 'メニュー画面の現在のBPM表示は 119 になる',
        },
      ],
    },
    async () => {
      await renderApp({ correctionOffsetMs: 0 });
      await reachBpm({
        bpmBand: 'Allegro（120〜149）',
        increaseCount: 0,
        bpm: '120',
      });
      await fireEvent.press(screen.getByRole('button', { name: '−' }));
      expect(screen.getByText('119')).toBeOnTheScreen();
    },
  );
});

describe('[本体:BPM]BPM帯の選択', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: 'BPM が 120 のとき',
          When: [
            'メニュー画面で BPM帯のドロップダウンから「Moderato（90〜119）」を選ぶ',
          ],
          Then: 'メニュー画面の現在のBPM表示は 90 になる',
        },
      ],
    },
    async () => {
      await renderApp({ correctionOffsetMs: 0 });
      await reachBpm({
        bpmBand: 'Allegro（120〜149）',
        increaseCount: 0,
        bpm: '120',
      });
      await selectFromDropdown('BPM帯', 'Moderato（90〜119）');
      expect(screen.getByText('90')).toBeOnTheScreen();
    },
  );
});

describe('[本体:BPM]BPM帯をまたぐBPMの増減', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: 'BPM が 89 のとき',
          When: ['メニュー画面で BPM の「＋」ボタンを押す'],
          Then: 'メニュー画面のBPM帯の表示は「Moderato（90〜119）」になる',
        },
      ],
    },
    async () => {
      await renderApp({ correctionOffsetMs: 0 });
      await reachBpm({
        bpmBand: 'Andante（60〜89）',
        increaseCount: 29,
        bpm: '89',
      });
      await fireEvent.press(screen.getByRole('button', { name: '＋' }));
      expect(
        screen.getByRole('combobox', {
          name: 'BPM帯',
          value: { text: 'Moderato（90〜119）' },
        }),
      ).toBeTruthy();
    },
  );
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: 'BPM が 90 のとき',
          When: ['メニュー画面で BPM の「−」ボタンを押す'],
          Then: 'メニュー画面のBPM帯の表示は「Andante（60〜89）」になる',
        },
      ],
    },
    async () => {
      await renderApp({ correctionOffsetMs: 0 });
      await reachBpm({
        bpmBand: 'Moderato（90〜119）',
        increaseCount: 0,
        bpm: '90',
      });
      await fireEvent.press(screen.getByRole('button', { name: '−' }));
      expect(
        screen.getByRole('combobox', {
          name: 'BPM帯',
          value: { text: 'Andante（60〜89）' },
        }),
      ).toBeTruthy();
    },
  );
});

describe('[本体:BPM]3連側が1拍3連のときのBPMの上限', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      観点: ['境界値'],
      steps: [
        {
          Given:
            '練習パターンが、イーブン側が 4分音符、3連側が 1拍3連で、BPM が 149 のとき',
          When: ['メニュー画面で BPM の「＋」ボタンを押す'],
          Then: 'メニュー画面の現在のBPM表示は 149 のまま変わらない',
        },
      ],
    },
    async () => {
      await renderApp({ correctionOffsetMs: 0 });
      await reachBpm({
        bpmBand: 'Allegro（120〜149）',
        increaseCount: 29,
        bpm: '149',
      });
      await fireEvent.press(screen.getByRole('button', { name: '＋' }));
      expect(screen.getByText('149')).toBeOnTheScreen();
    },
  );
});

describe('[本体:BPM]3連側が1拍3連のときの選べるBPM帯', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '練習パターンが、イーブン側が 4分音符、3連側が 1拍3連のとき',
          When: ['メニュー画面で BPM帯のドロップダウンを開く'],
          Then: 'メニュー画面のBPM帯のドロップダウンで、選べるBPM帯は「Andante（60〜89）」「Moderato（90〜119）」「Allegro（120〜149）」だけになる',
        },
      ],
    },
    async () => {
      await renderApp({ correctionOffsetMs: 0 });
      await fireEvent.press(screen.getByRole('combobox', { name: 'BPM帯' }));
      expect(selectableMenuItemNames()).toEqual([
        'Andante（60〜89）',
        'Moderato（90〜119）',
        'Allegro（120〜149）',
      ]);
    },
  );
});

describe('[本体:BPM]3連側が2拍3連のときの選べるBPM帯', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '練習パターンが、イーブン側が 4分音符、3連側が 2拍3連のとき',
          When: ['メニュー画面で BPM帯のドロップダウンを開く'],
          Then: 'メニュー画面のBPM帯のドロップダウンで、選べるBPM帯は「Andante（60〜89）」「Moderato（90〜119）」「Allegro（120〜149）」「Vivace（150〜179）」「Presto（180〜210）」になる',
        },
      ],
    },
    async () => {
      await renderApp({ correctionOffsetMs: 0 });
      await selectChart('右手', '2拍3連');
      await fireEvent.press(screen.getByRole('combobox', { name: 'BPM帯' }));
      expect(selectableMenuItemNames()).toEqual([
        'Andante（60〜89）',
        'Moderato（90〜119）',
        'Allegro（120〜149）',
        'Vivace（150〜179）',
        'Presto（180〜210）',
      ]);
    },
  );
});

describe('[本体:BPM]3連側を1拍3連に切り替えたときのBPMの表示', () => {
  async function switchToOneBeatTripletAtBpm200() {
    await renderApp({ correctionOffsetMs: 0 });
    await selectChart('右手', '2拍3連');
    await reachBpm({
      bpmBand: 'Presto（180〜210）',
      increaseCount: 20,
      bpm: '200',
    });
    await selectChart('右手', '1拍3連');
  }

  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            '左がイーブン、右が3連の割り当てで、練習パターンが、イーブン側が 4分音符、3連側が 2拍3連で、BPM が 200 のとき',
          When: ['メニュー画面で右手のドロップダウンから「1拍3連」を選ぶ'],
          Then: 'メニュー画面の現在のBPM表示は 149 になる',
        },
      ],
    },
    async () => {
      await switchToOneBeatTripletAtBpm200();
      expect(screen.getByText('149')).toBeOnTheScreen();
    },
  );

  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given:
            '左がイーブン、右が3連の割り当てで、練習パターンが、イーブン側が 4分音符、3連側が 2拍3連で、BPM が 200 のとき',
          When: ['メニュー画面で右手のドロップダウンから「1拍3連」を選ぶ'],
          Then: 'メニュー画面のBPM帯の表示は「Allegro（120〜149）」になる',
        },
      ],
    },
    async () => {
      await switchToOneBeatTripletAtBpm200();
      expect(
        screen.getByRole('combobox', {
          name: 'BPM帯',
          value: { text: 'Allegro（120〜149）' },
        }),
      ).toBeTruthy();
    },
  );
});
