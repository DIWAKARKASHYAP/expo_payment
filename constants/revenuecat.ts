/**
 * RevenueCat Configuration
 * 
 * Get your API keys from: https://app.revenuecat.com/
 * 
 * For testing, you can use the sandbox API key.
 * Make sure to set up your products in RevenueCat dashboard:
 * - Weekly subscription: $9/week
 * - Monthly subscription: $29/month
 */

// TODO: Replace with your actual RevenueCat API key
// You can find this in RevenueCat Dashboard > Project Settings > API Keys
export const REVENUECAT_API_KEY = {
  // For iOS - replace with your iOS API key
  ios: 'your_ios_api_key_here',
  // For Android - replace with your Android API key
  android: 'test_rzFnpUtQbgPYsUVkvHGvbebLilw',
  // For web/testing - you can use either key
  web: 'test_rzFnpUtQbgPYsUVkvHGvbebLilw',
};

// Product identifiers - these should match your RevenueCat product IDs
export const PRODUCT_IDS = {
  WEEKLY: 'weekly_subscription', // Replace with your actual weekly product ID
  MONTHLY: 'monthly_subscription', // Replace with your actual monthly product ID
};

