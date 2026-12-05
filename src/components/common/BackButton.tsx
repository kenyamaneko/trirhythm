import { AppButton } from './AppButton';

type BackButtonProps = {
  onPress: () => void;
  isDisabled?: boolean;
};

export function BackButton({ onPress, isDisabled = false }: BackButtonProps) {
  return <AppButton label="戻る" onPress={onPress} isDisabled={isDisabled} />;
}
