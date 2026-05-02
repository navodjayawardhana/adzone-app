module.exports = {
  expo: {
    name: "AdZone",
    slug: "adzone-mobile",
    version: "1.0.0",
    orientation: "portrait",
    scheme: "adzone",
    userInterfaceStyle: "automatic",
    newArchEnabled: true,
    splash: {
      backgroundColor: "#0066CC"
    },
    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.adzone.mobile"
    },
    android: {
      adaptiveIcon: {
        backgroundColor: "#0066CC"
      },
      package: "com.adzone.mobile"
    },
    web: {
      bundler: "metro",
      output: "static"
    },
    plugins: [
      "expo-router",
      "expo-secure-store",
      [
        "expo-image-picker",
        {
          photosPermission: "Allow AdZone to access your photos to upload ad images.",
          cameraPermission: "Allow AdZone to access your camera to take photos for ads."
        }
      ]
    ],
    experiments: {
      typedRoutes: true
    },
    extra: {
      router: {
        origin: false
      },
      eas: {
        projectId: "your-project-id"
      }
    }
  }
};

// Set the app root directory for expo-router
process.env.EXPO_ROUTER_APP_ROOT = './src/app';
