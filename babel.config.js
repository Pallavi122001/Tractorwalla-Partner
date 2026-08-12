module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    [
      'module-resolver',
      {
        root: ['./src'],
        extensions: ['.ios.js', '.android.js', '.js', '.ts', '.tsx', '.json'],
        alias: {
          '@api': './src/shared/services/api',
          '@assets': './src/assets',
          '@components': './src/shared/components',
          '@config': './src/config',
          '@constants': './src/shared/constants',
          '@context': './src/shared/context',
          '@hooks': './src/shared/hooks',
          '@interface': './src/shared/interface',
          '@localization': './src/app/localization',
          '@navigation': './src/app/navigation',
          '@screens': './src/modules',
          '@theme': './src/shared/theme',
          '@theme/*': './src/shared/theme/*',
          '@appTypes': './src/shared/types',
          '@appTypes/*': './src/shared/types/*',
          '@lib': './src/shared/lib',
          '@notification': './src/shared/notification',
          '@store': './src/app/store',
          '@utils': './src/shared/utils',
          '@images': './src/assets/images',
          '@icons': './src/assets/icons',
          '@svg': './src/assets/svg',
          '@styles': './src/shared/styles',
          '@scripts': './src/shared/scripts',
        },
      },
    ],
    'react-native-reanimated/plugin',
  ],
};


