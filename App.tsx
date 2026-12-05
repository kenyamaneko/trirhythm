import { StatusBar, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ReactNativeAppLifecycle } from './src/adapter/reactNativeAppLifecycle';
import { ReactNativeAudioPlayer } from './src/adapter/reactNativeAudioPlayer';
import { ReactNativeBackNavigation } from './src/adapter/reactNativeBackNavigation';
import { ReactNativeLinkOpener } from './src/adapter/reactNativeLinkOpener';
import { AsyncStorageStorage } from './src/adapter/asyncStorageStorage';
import { SystemClock } from './src/adapter/systemClock';
import { TimeoutScheduler } from './src/adapter/timeoutScheduler';
import { AppRoot } from './src/components/AppRoot';
import { Ports } from './src/port/ports';
import { version } from './package.json';

function createPorts(): Ports {
  const clock = new SystemClock();
  const scheduler = new TimeoutScheduler();
  const audioPlayer = new ReactNativeAudioPlayer(clock, scheduler);
  const storage = new AsyncStorageStorage();
  return {
    clock,
    scheduler,
    clickPlayer: audioPlayer,
    demoPlayer: audioPlayer,
    volumeController: audioPlayer,
    correctionOffsetStore: storage,
    highScoreStore: storage,
    volumeStore: storage,
    appLifecycle: new ReactNativeAppLifecycle(),
    backNavigation: new ReactNativeBackNavigation(),
    linkOpener: new ReactNativeLinkOpener(),
  };
}

const ports = createPorts();

function App() {
  const isDarkMode = useColorScheme() === 'dark';
  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <AppRoot ports={ports} appVersion={version} />
    </SafeAreaProvider>
  );
}

export default App;
