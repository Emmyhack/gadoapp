const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// Ensure Metro only looks in this project directory
config.watchFolders = [__dirname];
config.resolver.platforms = ['native', 'android', 'ios', 'web'];

// Prevent Metro from looking in parent directories
config.resolver.disableHierarchicalLookup = true;

module.exports = config;