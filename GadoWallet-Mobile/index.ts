/**
 * @format
 */

// Polyfills for React Native crypto and Solana support
import 'react-native-get-random-values';

// Buffer polyfill
import {Buffer} from 'buffer';
globalThis.Buffer = Buffer;

import {AppRegistry} from 'react-native';
import App from './src/App';
import {name as appName} from './package.json';

AppRegistry.registerComponent(appName, () => App);