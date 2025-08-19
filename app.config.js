require('dotenv/config');

module.exports = {
  expo: {
    name: "SafeSpaceApp",
    slug: "SafeSpaceApp",
    version: "1.0.0",
    platforms: ["web"],
    web: {
      favicon: "./assets/favicon.png",
      bundler: "metro"
    },
    extra: {
      googleMapsApiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || process.env.GOOGLE_MAPS_API_KEY,
    }
  }
};