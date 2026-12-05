# ADR-001: アプリは React Native で実装する

## ステータス

Accepted

## 結論

アプリは React Native で実装する。iOS でも Android でも 5ms 以内の刻みでタップ時刻が取れ、左右の同時タップもできるためである。

## 背景・課題

判定の精度は、タップ時刻の細かさと、左右の同時タップを取れるかに左右される。実機での測定は [タップ時刻の精度の測定](../reports/tap-precision.html) にある。

## 不採用案

- Unity で実装する: React Native で足りるため。React Native のほうが開発が早いため。
