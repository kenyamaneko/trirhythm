import { BackHandler } from 'react-native';
import { BackNavigation } from '../port/backNavigation';

/** React Native の `BackHandler` による、端末の戻る操作 */
export class ReactNativeBackNavigation implements BackNavigation {
  onBackRequested(handler: () => boolean): () => void {
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      handler,
    );
    return () => subscription.remove();
  }
}
