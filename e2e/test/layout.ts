import { execFileSync } from 'child_process';
import { expect } from '@jest/globals';
import { device, element } from 'detox';

const TOLERANCE = 1;
const ANDROID_SYSTEM_AREA_PATTERN =
  /InsetsSource id=\S+ type=(?:statusBars|navigationBars|displayCutout) frame=\[(\d+),(\d+)\]\[(\d+),(\d+)\] visible=true/g;

export type Rect = { x: number; y: number; width: number; height: number };
type NamedRect = { name: string; rect: Rect };
type SafeAreaInsets = {
  top: number;
  left: number;
  bottom: number;
  right: number;
};
type Attributes = {
  frame: Rect;
  elements?: Attributes[];
  safeAreaInsets?: SafeAreaInsets;
};

/** 画面に見える名前を、その要素を探す条件に対応させた表 */
export type ScreenElements = Readonly<Record<string, Detox.NativeMatcher>>;

async function readAttributes(
  matcher: Detox.NativeMatcher,
): Promise<Attributes> {
  return (await element(matcher).getAttributes()) as Attributes;
}

/**
 * 要素の位置と大きさを、画面全体の座標で読む。条件に当たる要素が複数あるときは、すべての要素を読む
 * @returns 名前と位置の組。要素が複数のときは、名前の末尾に連番を付ける
 */
async function readRects(
  name: string,
  matcher: Detox.NativeMatcher,
): Promise<NamedRect[]> {
  const attributes = await readAttributes(matcher);
  const { elements = [attributes] } = attributes;
  return elements.map((found, index) => ({
    name: elements.length === 1 ? name : `${name}#${index + 1}`,
    rect: found.frame,
  }));
}

export async function readAllRects(
  elements: ScreenElements,
): Promise<NamedRect[]> {
  return Object.entries(elements).reduce<Promise<NamedRect[]>>(
    async (previous, [name, matcher]) => [
      ...(await previous),
      ...(await readRects(name, matcher)),
    ],
    Promise.resolve([]),
  );
}

function band(x: number, y: number, width: number, height: number): Rect {
  return { x, y, width, height };
}

async function readIosSystemAreas(
  screenMatcher: Detox.NativeMatcher,
): Promise<Rect[]> {
  const { frame, safeAreaInsets } = await readAttributes(screenMatcher);
  const { top, left, bottom, right } = safeAreaInsets as SafeAreaInsets;
  return [
    band(frame.x, frame.y, frame.width, top),
    band(frame.x, frame.y + frame.height - bottom, frame.width, bottom),
    band(frame.x, frame.y, left, frame.height),
    band(frame.x + frame.width - right, frame.y, right, frame.height),
  ];
}

async function readAndroidSystemAreas(): Promise<Rect[]> {
  const windowState = execFileSync(
    'adb',
    ['-s', device.id, 'shell', 'dumpsys', 'window'],
    { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
  );
  return Array.from(windowState.matchAll(ANDROID_SYSTEM_AREA_PATTERN)).map(
    ([, left, top, right, bottom]) =>
      band(
        Number(left),
        Number(top),
        Number(right) - Number(left),
        Number(bottom) - Number(top),
      ),
  );
}

/**
 * ステータスバー・切り欠き・ホームインジケーターなどのシステム領域を読む。
 * iOS は画面の安全領域の余白から、Android は OS の画面情報 (adb) から求める
 * @param screenMatcher 画面全体を覆う要素
 */
export async function readSystemAreas(
  screenMatcher: Detox.NativeMatcher,
): Promise<NamedRect[]> {
  const readers = {
    ios: () => readIosSystemAreas(screenMatcher),
    android: () => readAndroidSystemAreas(),
  };
  const areas = await readers[device.getPlatform()]();
  return areas.map((rect, index) => ({
    name: `システム領域#${index + 1}`,
    rect,
  }));
}

export async function readScreenRect(
  screenMatcher: Detox.NativeMatcher,
): Promise<Rect> {
  return (await readAttributes(screenMatcher)).frame;
}

function isInside(inner: Rect, outer: Rect): boolean {
  return (
    inner.x >= outer.x - TOLERANCE &&
    inner.y >= outer.y - TOLERANCE &&
    inner.x + inner.width <= outer.x + outer.width + TOLERANCE &&
    inner.y + inner.height <= outer.y + outer.height + TOLERANCE
  );
}

function overlaps(first: Rect, second: Rect): boolean {
  const overlapWidth =
    Math.min(first.x + first.width, second.x + second.width) -
    Math.max(first.x, second.x);
  const overlapHeight =
    Math.min(first.y + first.height, second.y + second.height) -
    Math.max(first.y, second.y);
  return overlapWidth > TOLERANCE && overlapHeight > TOLERANCE;
}

/** 画面の端からはみ出している要素の名前を返す。はみ出す要素が無ければ空になる */
export function findOutsideScreen(
  targets: NamedRect[],
  screen: Rect,
): string[] {
  return targets
    .filter(target => !isInside(target.rect, screen))
    .map(target => `${target.name} ${JSON.stringify(target.rect)}`);
}

/** 重なっている要素の組の名前を返す。重なる要素が無ければ空になる */
export function findOverlaps(targets: NamedRect[]): string[] {
  return targets.flatMap((first, index) =>
    targets
      .slice(index + 1)
      .filter(second => overlaps(first.rect, second.rect))
      .map(
        second =>
          `${first.name} ${JSON.stringify(first.rect)} と ${
            second.name
          } ${JSON.stringify(second.rect)}`,
      ),
  );
}

/** システム領域と重なっている要素の名前を返す。重なる要素が無ければ空になる */
export function findOverlapsWith(
  targets: NamedRect[],
  areas: NamedRect[],
): string[] {
  return targets.flatMap(target =>
    areas
      .filter(area => overlaps(target.rect, area.rect))
      .map(
        area =>
          `${target.name} ${JSON.stringify(target.rect)} と ${
            area.name
          } ${JSON.stringify(area.rect)}`,
      ),
  );
}

export async function expectInsideScreen(
  elements: ScreenElements,
  screenMatcher: Detox.NativeMatcher,
): Promise<void> {
  const targets = await readAllRects(elements);
  const screen = await readScreenRect(screenMatcher);
  expect(findOutsideScreen(targets, screen)).toEqual([]);
}

export async function expectNoOverlap(elements: ScreenElements): Promise<void> {
  expect(findOverlaps(await readAllRects(elements))).toEqual([]);
}

export async function expectClearOfSystemAreas(
  elements: ScreenElements,
  screenMatcher: Detox.NativeMatcher,
): Promise<void> {
  const targets = await readAllRects(elements);
  const areas = await readSystemAreas(screenMatcher);
  expect(findOverlapsWith(targets, areas)).toEqual([]);
}
