import { ReactNode, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import {
  Colors,
  FONT_SIZES,
  MIN_TOUCH_SIZE,
  SPACING,
} from '../../constants/theme';
import { useThemedStyles } from '../../hooks/useThemedStyles';
import { AppText } from './AppText';

export type DropdownOption<T extends string> = {
  value: T;
  label: string;
  /** 選べないとき true。一覧には表示する */
  isDisabled?: boolean;
};

type DropdownProps<T extends string> = {
  /** 見出し。スクリーンリーダーでの名前になる */
  heading: string;
  /** 見出しの横に置く表示 */
  headingAddon?: ReactNode;
  options: readonly DropdownOption<T>[];
  selectedValue: T;
  onSelect: (value: T) => void;
};

export function Dropdown<T extends string>({
  heading,
  headingAddon,
  options,
  selectedValue,
  onSelect,
}: DropdownProps<T>) {
  const styles = useThemedStyles(createStyles);
  const [isOpen, setIsOpen] = useState(false);
  const selectedOption = options.find(option => option.value === selectedValue);
  if (selectedOption === undefined) {
    throw new Error(`選択中の値 ${selectedValue} が選択肢にありません`);
  }

  return (
    <View>
      <View style={styles.headingRow}>
        <AppText style={styles.heading}>{heading}</AppText>
        {headingAddon}
      </View>
      <Pressable
        accessibilityRole="combobox"
        accessibilityLabel={heading}
        accessibilityValue={{ text: selectedOption.label }}
        accessibilityState={{ expanded: isOpen }}
        onPress={() => setIsOpen(true)}
        style={styles.trigger}
      >
        <AppText style={styles.value}>{selectedOption.label}</AppText>
        <AppText style={styles.arrow} importantForAccessibility="no">
          ▾
        </AppText>
      </Pressable>
      <Modal
        transparent
        visible={isOpen}
        animationType="none"
        statusBarTranslucent
        supportedOrientations={['landscape']}
        onRequestClose={() => setIsOpen(false)}
      >
        <View style={styles.overlay}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="閉じる"
            onPress={() => setIsOpen(false)}
            style={StyleSheet.absoluteFill}
          />
          <View accessibilityViewIsModal style={styles.panel}>
            {options.map(option => (
              <Pressable
                key={option.value}
                accessibilityRole="menuitem"
                accessibilityLabel={option.label}
                accessibilityState={{
                  selected: option.value === selectedValue,
                  disabled: option.isDisabled === true,
                }}
                disabled={option.isDisabled === true}
                onPress={() => {
                  setIsOpen(false);
                  onSelect(option.value);
                }}
                style={styles.option}
              >
                <AppText
                  style={[
                    styles.optionLabel,
                    option.isDisabled === true && styles.disabledLabel,
                    option.value === selectedValue && styles.selectedLabel,
                  ]}
                >
                  {option.label}
                </AppText>
              </Pressable>
            ))}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    headingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 4,
    },
    heading: {
      fontSize: FONT_SIZES.body,
      fontWeight: '500',
      color: colors.textMuted,
    },
    trigger: {
      minHeight: MIN_TOUCH_SIZE,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: SPACING.medium,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 8,
      backgroundColor: colors.background,
    },
    value: {
      flexShrink: 1,
      fontSize: FONT_SIZES.button,
      fontWeight: '500',
      color: colors.text,
    },
    arrow: { fontSize: FONT_SIZES.caption, color: colors.textMuted },
    overlay: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.overlay,
    },
    panel: {
      minWidth: 240,
      paddingVertical: SPACING.small,
      borderRadius: 8,
      backgroundColor: colors.background,
    },
    option: {
      minHeight: MIN_TOUCH_SIZE - 4,
      justifyContent: 'center',
      paddingHorizontal: SPACING.large,
    },
    optionLabel: { fontSize: FONT_SIZES.button, color: colors.text },
    disabledLabel: { color: colors.disabled },
    selectedLabel: { fontWeight: 'bold' },
  });
