const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');
const { withTamagui } = require('@tamagui/metro-plugin');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const config = {};

module.exports = withTamagui(mergeConfig(getDefaultConfig(__dirname), config), {
	components: ['tamagui'],
	config: './tamagui.config.ts',
});
