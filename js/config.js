/**
 * App Configuration
 * Central configuration for the application template
 */
export const CONFIG = {
  // App Identity
  appName: "YOUR_APP_NAME",
  
  // Firestore Collection
  firebaseCollection: "YOUR_COLLECTION_NAME_users",
  
  // Paddle Pricing IDs (placeholders for actual implementation)
  paddlePriceAnnual: "pri_annual_placeholder",
  paddlePriceLifetime: "pri_lifetime_placeholder",
  
  // Paddle Configuration
  paddleToken: "YOUR_PADDLE_LIVE_TOKEN", 
  
  // Firebase Configuration (placeholders to prevent cross-project leaks)
  firebase: {
    apiKey: "YOUR_FIREBASE_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.firebasestorage.app",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID",
  },
  
  // UI Configuration
  ui: {
    notifications: {
      successDuration: 3000,
      errorDuration: 5000,
      warningDuration: 4000,
    },
    animations: {
      modalTransitionMs: 300,
      loadingDelayMs: 500,
    },
  },
  
  // Feature Flags
  features: {
    enableGoogleAuth: true,
    enablePaywall: true,
    enableNotifications: true,
  },
};