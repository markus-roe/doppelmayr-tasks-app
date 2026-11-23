import '@expo/metro-runtime';
import { LoadSkiaWeb } from '@shopify/react-native-skia/lib/module/web';

// Initialize CanvasKit before route modules import Skia.
LoadSkiaWeb({ locateFile: () => '/canvaskit.wasm' })
  .then(() => { require('expo-router/entry'); })
  .catch((error: unknown) => {
    console.error('Skia web initialization failed', error);
    document.body.textContent = 'Die Grafik konnte nicht geladen werden. Bitte die Seite neu laden.';
  });
