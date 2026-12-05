import '@testing-library/react-native/dist/matchers/extend-expect';
import { fireEvent, screen } from '@testing-library/react-native';
import { defineCase } from '../test/defineCase';
import { renderApp, touchVolumeSlider } from '../test/renderApp';

describe('[共通:設定]音量の調整', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          When: ['設定画面で音量のスライダーを 50% の位置にする'],
          Then: '設定画面の音量の現在値は「50%」と表示される',
        },
      ],
    },
    async () => {
      await renderApp({ correctionOffsetMs: 0 });
      await fireEvent.press(screen.getByRole('button', { name: '設定' }));
      await touchVolumeSlider(50);
      expect(screen.getByText('50%')).toBeOnTheScreen();
    },
  );
});

describe('[共通:設定]タイミング補正の表示', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: '補正値「+24 ms」が保存されているとき',
          When: ['メニュー画面で設定ボタンを押す'],
          Then: '設定画面のタイミング補正の項目に「+24 ms」が表示される',
        },
      ],
    },
    async () => {
      await renderApp({ correctionOffsetMs: 24 });
      await fireEvent.press(screen.getByRole('button', { name: '設定' }));
      expect(
        screen.getByRole('button', {
          name: 'タイミング補正',
          value: { text: '+24 ms' },
        }),
      ).toBeTruthy();
    },
  );
});

describe('[共通:設定]ページへのリンク', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          When: ['設定画面の「利用規約」のリンクを押す'],
          Then: '端末で、ページ『https://www.apple.com/legal/internet-services/itunes/dev/stdeula/』が開かれる',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp({ correctionOffsetMs: 0 });
      await fireEvent.press(screen.getByRole('button', { name: '設定' }));
      await fireEvent.press(screen.getByRole('link', { name: '利用規約' }));
      expect(ports.linkOpener.openedUrls).toEqual([
        'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/',
      ]);
    },
  );
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          When: ['設定画面の「プライバシーポリシー」のリンクを押す'],
          Then: '端末で、ページ『https://keyandnotes.com/privacy/#trirhythm』が開かれる',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp({ correctionOffsetMs: 0 });
      await fireEvent.press(screen.getByRole('button', { name: '設定' }));
      await fireEvent.press(
        screen.getByRole('link', { name: 'プライバシーポリシー' }),
      );
      expect(ports.linkOpener.openedUrls).toEqual([
        'https://keyandnotes.com/privacy/#trirhythm',
      ]);
    },
  );
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          When: ['設定画面の「お問い合わせ」のリンクを押す'],
          Then: '端末で、ページ『https://forms.gle/Ssm9tQfqAK1Pk5ft6』が開かれる',
        },
      ],
    },
    async () => {
      const { ports } = await renderApp({ correctionOffsetMs: 0 });
      await fireEvent.press(screen.getByRole('button', { name: '設定' }));
      await fireEvent.press(screen.getByRole('link', { name: 'お問い合わせ' }));
      expect(ports.linkOpener.openedUrls).toEqual([
        'https://forms.gle/Ssm9tQfqAK1Pk5ft6',
      ]);
    },
  );
});

describe('[共通:設定]バージョンの表示', () => {
  defineCase(
    {
      種別: '部品間結合テスト',
      正常異常: '正常系',
      steps: [
        {
          Given: 'アプリのバージョンが 1.0.0 のとき',
          When: ['メニュー画面で設定ボタンを押す'],
          Then: '設定画面の「バージョン」の見出しの下に、「v1.0.0」が表示される',
        },
      ],
    },
    async () => {
      await renderApp({ correctionOffsetMs: 0, appVersion: '1.0.0' });
      await fireEvent.press(screen.getByRole('button', { name: '設定' }));
      expect(screen.getByText('バージョン')).toBeOnTheScreen();
      expect(screen.getByText('v1.0.0')).toBeOnTheScreen();
    },
  );
});
