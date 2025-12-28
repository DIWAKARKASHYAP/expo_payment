# RevenueCat Setup Guide

This guide will help you set up RevenueCat for subscription payments in your Expo app.

## Prerequisites

1. A RevenueCat account (sign up at https://app.revenuecat.com/)
2. An Apple Developer account (for iOS)
3. A Google Play Console account (for Android)

## Step 1: Create Products in App Store Connect / Google Play Console

### iOS (App Store Connect)
1. Go to App Store Connect > Your App > Features > In-App Purchases
2. Create two subscription products:
   - **Weekly Subscription**: $9.99/week
   - **Monthly Subscription**: $29.99/month
3. Note down the Product IDs (e.g., `weekly_subscription`, `monthly_subscription`)

### Android (Google Play Console)
1. Go to Google Play Console > Your App > Monetize > Products > Subscriptions
2. Create two subscription products with the same Product IDs as iOS
3. Set the prices to match iOS

## Step 2: Configure RevenueCat

1. Log in to [RevenueCat Dashboard](https://app.revenuecat.com/)
2. Create a new project or select an existing one
3. Add your app:
   - **iOS**: Add your Bundle ID
   - **Android**: Add your Package Name
4. Configure products:
   - Go to Products > Add Product
   - Enter the Product IDs from Step 1
   - Map them to entitlements (e.g., `premium`)

## Step 3: Get Your API Keys

1. In RevenueCat Dashboard, go to **Project Settings** > **API Keys**
2. Copy your API keys:
   - **iOS API Key** (starts with `appl_`)
   - **Android API Key** (starts with `goog_`)

## Step 4: Update Configuration

1. Open `constants/revenuecat.ts`
2. Replace the placeholder API keys with your actual keys:
   ```typescript
   export const REVENUECAT_API_KEY = {
     ios: 'appl_YOUR_IOS_API_KEY_HERE',
     android: 'goog_YOUR_ANDROID_API_KEY_HERE',
     web: 'appl_YOUR_IOS_API_KEY_HERE', // or android key
   };
   ```

3. Update the Product IDs to match your App Store/Play Store products:
   ```typescript
   export const PRODUCT_IDS = {
     WEEKLY: 'your_weekly_product_id',
     MONTHLY: 'your_monthly_product_id',
   };
   ```

## Step 5: Test Your Integration

### iOS Testing
1. Use a sandbox tester account in App Store Connect
2. Sign out of your Apple ID on the device/simulator
3. When prompted during purchase, sign in with the sandbox account

### Android Testing
1. Add test accounts in Google Play Console > Settings > License Testing
2. Use a test account to make purchases

## Features Implemented

✅ **Subscription Plans**: Weekly ($9) and Monthly ($29) plans
✅ **Dynamic Pricing**: Prices loaded from RevenueCat offerings
✅ **Purchase Flow**: Complete purchase flow with error handling
✅ **Restore Purchases**: Ability to restore previous purchases
✅ **Subscription Status**: Check if user has active subscription
✅ **Cross-Platform**: Works on iOS, Android, and Web

## Usage

The payment component is automatically integrated into the Payment tab. Users can:
- View available subscription plans
- Select a plan (weekly or monthly)
- Purchase subscriptions through RevenueCat
- Restore previous purchases

## Troubleshooting

### "Package not available" error
- Check that your Product IDs match in `constants/revenuecat.ts`
- Verify products are configured in RevenueCat dashboard
- Ensure products are approved in App Store Connect/Play Console

### "API key not configured" warning
- Make sure you've updated the API keys in `constants/revenuecat.ts`
- Verify the API keys are correct for your platform

### Purchases not working
- Check that you're using a sandbox/test account
- Verify your RevenueCat project is properly configured
- Check the RevenueCat dashboard for error logs

## Additional Resources

- [RevenueCat Documentation](https://docs.revenuecat.com/)
- [React Native Purchases SDK](https://github.com/RevenueCat/react-native-purchases)
- [RevenueCat Dashboard](https://app.revenuecat.com/)

