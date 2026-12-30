// Expo app config (ADR 0006 Decision 2): the display name comes from the brand configuration.
// `slug` and `scheme` are identifiers and stay as they are until the owner instructs a rename.
import type { ExpoConfig } from 'expo/config';
import brand from './src/shared/brand.json';

const config: ExpoConfig = {
  name: brand.displayName,
  slug: 'repone',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'automatic',
  ios: {
    supportsTablet: true,
  },
  android: {
    adaptiveIcon: {
      backgroundColor: '#E6F4FE',
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
  },
  web: {
    favicon: './assets/favicon.png',
  },
  scheme: 'repone',
  plugins: ['expo-router', 'expo-sqlite', 'expo-status-bar'],
};

export default config;
