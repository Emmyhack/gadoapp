import {getDefaultConfig, mergeConfig} from '@react-native/metro-config';

/**
 * Metro configuration
 * https://facebook.github.io/metro/docs/configuration
 */
const config = {
  resolver: {
    alias: {
      crypto: 'react-native-crypto',
      stream: 'stream-browserify',
      buffer: 'buffer',
    },
  },
  transformer: {
    getTransformOptions: async () => ({
      transform: {
        experimentalImportSupport: false,
        inlineRequires: true,
      },
    }),
  },
};

export default mergeConfig(getDefaultConfig(__dirname), config as any);