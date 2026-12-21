import { defineCase } from '../../test/defineCase';
import {
  CorrectionResult,
  calculateCorrection,
  createCalibrationClickTimes,
} from './timingCorrection';

describe('[タイミング補正]補正値の計算', () => {
  const clickTimesMs = createCalibrationClickTimes();

  function createTapTimeOnClick(beat: number, deviationMs: number): number {
    return clickTimesMs[beat - 1] + deviationMs;
  }

  function createTapTimesOnClicksFrom(
    firstBeat: number,
    deviationsMs: readonly number[],
  ): number[] {
    return deviationsMs.map((deviationMs, index) =>
      createTapTimeOnClick(firstBeat + index, deviationMs),
    );
  }

  const sevenZeroDeviations = [0, 0, 0, 0, 0, 0, 0];

  defineCase(
    {
      steps: [
        {
          When: [
            '5拍目から13拍目のクリックに、順にズレ -50 ms・-20 ms・+10 ms・+20 ms・+30 ms・+40 ms・+50 ms・+60 ms・+90 ms のタップをして、補正値を計算する',
          ],
          Then: '補正値は +30 ms になる',
        },
      ],
    },
    () => {
      const tapTimesMs = createTapTimesOnClicksFrom(
        5,
        [-50, -20, 10, 20, 30, 40, 50, 60, 90],
      );

      expect(calculateCorrection(tapTimesMs)).toEqual({
        kind: 'measured',
        correctionOffsetMs: 30,
      });
    },
  );

  defineCase(
    {
      steps: [
        {
          When: [
            '13拍目から20拍目のクリックに、順にズレ +10 ms・+20 ms・+20 ms・+20 ms・+40 ms・+50 ms・+60 ms・+70 ms のタップをして、補正値を計算する',
          ],
          Then: '補正値は +30 ms になる',
        },
      ],
    },
    () => {
      const tapTimesMs = createTapTimesOnClicksFrom(
        13,
        [10, 20, 20, 20, 40, 50, 60, 70],
      );

      expect(calculateCorrection(tapTimesMs)).toEqual({
        kind: 'measured',
        correctionOffsetMs: 30,
      });
    },
  );

  defineCase(
    {
      steps: [
        {
          When: [
            '5拍目から11拍目のクリックに、ズレ 0 ms のタップを1回ずつして、補正値を計算する',
          ],
          Then: '有効なタップが足りず、補正値は求まらない',
        },
      ],
    },
    () => {
      const tapTimesMs = createTapTimesOnClicksFrom(5, sevenZeroDeviations);

      expect(calculateCorrection(tapTimesMs)).toEqual({
        kind: 'insufficientTaps',
      });
    },
  );

  defineCase(
    {
      steps: [
        {
          When: [
            '5拍目から11拍目のクリックにズレ 0 ms のタップを1回ずつ、4拍目のクリックにズレ 0 ms のタップを1回して、補正値を計算する',
          ],
          Then: '有効なタップが足りず、補正値は求まらない',
        },
      ],
    },
    () => {
      const tapTimesMs = [
        createTapTimeOnClick(4, 0),
        ...createTapTimesOnClicksFrom(5, sevenZeroDeviations),
      ];

      expect(calculateCorrection(tapTimesMs)).toEqual({
        kind: 'insufficientTaps',
      });
    },
  );

  const rows: readonly {
    deviationLabel: string;
    deviationMs: number;
    outcome: string;
    result: CorrectionResult;
  }[] = [
    {
      deviationLabel: '+100 ms',
      deviationMs: 100,
      outcome: '補正値は 0 ms になる',
      result: { kind: 'measured', correctionOffsetMs: 0 },
    },
    {
      deviationLabel: '-100 ms',
      deviationMs: -100,
      outcome: '補正値は 0 ms になる',
      result: { kind: 'measured', correctionOffsetMs: 0 },
    },
    {
      deviationLabel: '+101 ms',
      deviationMs: 101,
      outcome: '有効なタップが足りず、補正値は求まらない',
      result: { kind: 'insufficientTaps' },
    },
    {
      deviationLabel: '-101 ms',
      deviationMs: -101,
      outcome: '有効なタップが足りず、補正値は求まらない',
      result: { kind: 'insufficientTaps' },
    },
  ];

  for (const { deviationLabel, deviationMs, outcome, result } of rows) {
    defineCase(
      {
        steps: [
          {
            When: [
              `5拍目から11拍目のクリックにズレ 0 ms のタップを1回ずつ、12拍目のクリックにズレ ${deviationLabel} のタップを1回して、補正値を計算する`,
            ],
            Then: outcome,
          },
        ],
      },
      () => {
        const tapTimesMs = [
          ...createTapTimesOnClicksFrom(5, sevenZeroDeviations),
          createTapTimeOnClick(12, deviationMs),
        ];

        expect(calculateCorrection(tapTimesMs)).toEqual(result);
      },
    );
  }
});
