const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// .txt uzantısını varlık (asset) olarak ekliyoruz
config.resolver.assetExts.push('lrc');

module.exports = config;