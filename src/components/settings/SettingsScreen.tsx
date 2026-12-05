import { Pressable, StyleSheet, View } from 'react-native';
import {
  Colors,
  FONT_SIZES,
  MIN_TOUCH_SIZE,
  SPACING,
} from '../../constants/theme';
import { useThemedStyles } from '../../hooks/useThemedStyles';
import {
  CONTACT_URL,
  DEVELOPER_NAME,
  PRIVACY_POLICY_URL,
  TERMS_OF_USE_URL,
} from '../../constants/links';
import { AppText } from '../common/AppText';
import { BackButton } from '../common/BackButton';
import { ScreenFrame } from '../common/ScreenFrame';
import { VolumeSlider } from '../common/VolumeSlider';
import { formatCorrectionOffset } from '../formatters';

const HEADER_SIDE_WIDTH = 96;

type SettingsScreenProps = {
  volumePercent: number;
  /** 保存した補正値 (ms) */
  correctionOffsetMs: number;
  /** アプリのバージョン (例: 1.0.0) */
  appVersion: string;
  onBack: () => void;
  onChangeVolume: (volumePercent: number) => void;
  onOpenTimingCorrection: () => void;
  onOpenLink: (url: string) => void;
};

export function SettingsScreen({
  volumePercent,
  correctionOffsetMs,
  appVersion,
  onBack,
  onChangeVolume,
  onOpenTimingCorrection,
  onOpenLink,
}: SettingsScreenProps) {
  const styles = useThemedStyles(createStyles);
  const correctionText = formatCorrectionOffset(correctionOffsetMs);
  return (
    <ScreenFrame testID="settings-screen">
      <View style={styles.header}>
        <View style={styles.headerSide}>
          <BackButton onPress={onBack} />
        </View>
        <AppText accessibilityRole="header" style={styles.title}>
          設定
        </AppText>
        <View style={styles.headerSide} />
      </View>
      <View style={styles.body}>
        <View style={styles.column}>
          <View>
            <AppText style={styles.sectionLabel}>音量</AppText>
            <View style={styles.box}>
              <View style={styles.slider}>
                <VolumeSlider
                  label="音量"
                  volumePercent={volumePercent}
                  onChange={onChangeVolume}
                />
              </View>
              <AppText
                style={styles.volumeValue}
              >{`${volumePercent}%`}</AppText>
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="タイミング補正"
            accessibilityValue={{ text: correctionText }}
            onPress={onOpenTimingCorrection}
          >
            <AppText style={styles.sectionLabel}>タイミング補正</AppText>
            <View style={styles.box}>
              <AppText style={styles.correctionValue}>{correctionText}</AppText>
              <AppText importantForAccessibility="no" style={styles.chevron}>
                ›
              </AppText>
            </View>
          </Pressable>
        </View>
        <View style={styles.column}>
          <View>
            <LinkItem
              label="利用規約"
              onPress={() => onOpenLink(TERMS_OF_USE_URL)}
            />
            <LinkItem
              label="プライバシーポリシー"
              onPress={() => onOpenLink(PRIVACY_POLICY_URL)}
            />
            <LinkItem
              label="お問い合わせ"
              onPress={() => onOpenLink(CONTACT_URL)}
            />
          </View>
          <View style={styles.info}>
            <View>
              <AppText style={styles.sectionLabel}>開発者</AppText>
              <AppText style={styles.infoText}>{DEVELOPER_NAME}</AppText>
            </View>
            <View>
              <AppText style={styles.sectionLabel}>バージョン</AppText>
              <AppText style={styles.infoText}>{`v${appVersion}`}</AppText>
            </View>
          </View>
        </View>
      </View>
    </ScreenFrame>
  );
}

type LinkItemProps = {
  label: string;
  onPress: () => void;
};

function LinkItem({ label, onPress }: LinkItemProps) {
  const styles = useThemedStyles(createStyles);
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={label}
      onPress={onPress}
      style={styles.link}
    >
      <AppText style={styles.linkText}>{label}</AppText>
    </Pressable>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingBottom: SPACING.small,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    headerSide: { width: HEADER_SIDE_WIDTH, alignItems: 'flex-start' },
    title: {
      fontSize: FONT_SIZES.title,
      fontWeight: '600',
      color: colors.text,
    },
    body: {
      flex: 1,
      flexDirection: 'row',
      gap: SPACING.large,
      paddingTop: SPACING.medium,
    },
    column: { flex: 1, justifyContent: 'space-between' },
    sectionLabel: {
      fontSize: FONT_SIZES.body,
      fontWeight: '500',
      color: colors.textMuted,
      marginBottom: 4,
    },
    box: {
      minHeight: MIN_TOUCH_SIZE,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: SPACING.medium,
      paddingHorizontal: SPACING.medium,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 8,
      backgroundColor: colors.surface,
    },
    slider: { flex: 1 },
    volumeValue: {
      fontSize: FONT_SIZES.body,
      fontWeight: '600',
      color: colors.text,
    },
    correctionValue: {
      fontSize: FONT_SIZES.button,
      fontWeight: '500',
      color: colors.text,
    },
    chevron: { fontSize: FONT_SIZES.title, color: colors.textMuted },
    link: { minHeight: MIN_TOUCH_SIZE, justifyContent: 'center' },
    linkText: {
      fontSize: FONT_SIZES.button,
      fontWeight: '500',
      color: colors.link,
    },
    info: { flexDirection: 'row', gap: SPACING.large + 8 },
    infoText: {
      fontSize: FONT_SIZES.button,
      fontWeight: '500',
      color: colors.text,
    },
  });
