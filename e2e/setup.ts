import { afterAll } from '@jest/globals';
import { device } from 'detox';

afterAll(async () => {
  await device.terminateApp();
});
