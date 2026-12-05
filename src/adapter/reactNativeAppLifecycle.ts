import { AppState } from 'react-native';
import { AppLifecycle } from '../port/appLifecycle';

/** React Native の `AppState` による、アプリの状態の変化 */
export class ReactNativeAppLifecycle implements AppLifecycle {
  onEnteredBackground(listener: () => void): () => void {
    const subscription = AppState.addEventListener('change', nextState => {
      if (nextState === 'background') {
        listener();
      }
    });
    return () => subscription.remove();
  }
}
