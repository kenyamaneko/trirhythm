import { Linking } from 'react-native';
import { LinkOpener } from '../port/linkOpener';

/** React Native の `Linking` による、端末でのページの表示 */
export class ReactNativeLinkOpener implements LinkOpener {
  async openUrl(url: string): Promise<void> {
    await Linking.openURL(url);
  }
}
