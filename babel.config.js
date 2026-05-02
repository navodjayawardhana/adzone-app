module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      [
        'module-resolver',
        {
          root: ['./src'],
          alias: {
            '@': './src',
            '@components': './src/components',
            '@services': './src/services',
            '@stores': './src/stores',
            '@hooks': './src/hooks',
            '@types': './src/types',
            '@utils': './src/utils',
            '@theme': './src/theme',
            '@i18n': './src/i18n',
            '@schemas': './src/schemas',
          },
        },
      ],
      'react-native-reanimated/plugin',
    ],
  };
};
