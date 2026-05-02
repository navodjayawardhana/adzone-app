const { getDefaultConfig } = require('expo/metro-config');

// Set the app root directory for expo-router BEFORE getting config
process.env.EXPO_ROUTER_APP_ROOT = './src/app';

const config = getDefaultConfig(__dirname);

module.exports = config;
