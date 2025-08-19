const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Ensure platform-specific extensions are resolved correctly
config.resolver.platforms = ['ios', 'android', 'native', 'web'];

// Enable environment variables in Metro bundler
config.resolver.alias = {
  ...config.resolver.alias,
};

module.exports = config;