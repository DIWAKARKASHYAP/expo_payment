import Purchases, {
  CustomerInfo,
  Offerings,
  PurchasesOffering,
  PurchasesPackage,
  PurchasesStoreProduct,
} from 'react-native-purchases';
import { Platform } from 'react-native';
import { REVENUECAT_API_KEY, PRODUCT_IDS } from '@/constants/revenuecat';

class RevenueCatService {
  private isConfigured = false;

  /**
   * Initialize RevenueCat SDK
   * Call this once when your app starts (e.g., in App.tsx or _layout.tsx)
   */
  async configure(userId?: string): Promise<void> {
    if (this.isConfigured) {
      console.log('RevenueCat already configured');
      return;
    }

    try {
      const apiKey = Platform.select({
        ios: REVENUECAT_API_KEY.ios,
        android: REVENUECAT_API_KEY.android,
        default: REVENUECAT_API_KEY.web,
      });

      if (!apiKey || apiKey.includes('your_')) {
        console.warn(
          'RevenueCat API key not configured. Please set your API key in constants/revenuecat.ts'
        );
        return;
      }

      await Purchases.configure({ apiKey });
      this.isConfigured = true;

      if (userId) {
        await Purchases.logIn(userId);
      }

      console.log('RevenueCat configured successfully');
    } catch (error) {
      console.error('Error configuring RevenueCat:', error);
      throw error;
    }
  }

  /**
   * Get available offerings (subscription plans)
   */
  async getOfferings(): Promise<Offerings | null> {
    try {
      if (!this.isConfigured) {
        await this.configure();
      }
      const offerings = await Purchases.getOfferings();
      return offerings;
    } catch (error) {
      console.error('Error fetching offerings:', error);
      return null;
    }
  }

  /**
   * Get current customer info
   */
  async getCustomerInfo(): Promise<CustomerInfo | null> {
    try {
      if (!this.isConfigured) {
        await this.configure();
      }
      const customerInfo = await Purchases.getCustomerInfo();
      return customerInfo;
    } catch (error) {
      console.error('Error fetching customer info:', error);
      return null;
    }
  }

  /**
   * Check if user has active subscription
   */
  async hasActiveSubscription(): Promise<boolean> {
    try {
      const customerInfo = await this.getCustomerInfo();
      if (!customerInfo) return false;
      return customerInfo.entitlements.active.length > 0;
    } catch (error) {
      console.error('Error checking subscription status:', error);
      return false;
    }
  }

  /**
   * Purchase a package
   */
  async purchasePackage(packageToPurchase: PurchasesPackage): Promise<CustomerInfo> {
    try {
      if (!this.isConfigured) {
        await this.configure();
      }
      const { customerInfo } = await Purchases.purchasePackage(packageToPurchase);
      return customerInfo;
    } catch (error: any) {
      console.error('Error purchasing package:', error);
      
      // Handle user cancellation
      if (error.userCancelled) {
        throw new Error('Purchase was cancelled');
      }
      
      // Handle other errors
      throw new Error(error.message || 'Failed to complete purchase');
    }
  }

  /**
   * Restore purchases
   */
  async restorePurchases(): Promise<CustomerInfo> {
    try {
      if (!this.isConfigured) {
        await this.configure();
      }
      const customerInfo = await Purchases.restorePurchases();
      return customerInfo;
    } catch (error) {
      console.error('Error restoring purchases:', error);
      throw error;
    }
  }

  /**
   * Identify user (for analytics and cross-platform sync)
   */
  async identifyUser(userId: string): Promise<void> {
    try {
      if (!this.isConfigured) {
        await this.configure();
      }
      await Purchases.logIn(userId);
    } catch (error) {
      console.error('Error identifying user:', error);
      throw error;
    }
  }

  /**
   * Reset user (logout)
   */
  async resetUser(): Promise<void> {
    try {
      await Purchases.logOut();
    } catch (error) {
      console.error('Error resetting user:', error);
      throw error;
    }
  }

  /**
   * Get package by identifier
   */
  getPackageByIdentifier(
    offerings: Offerings | null,
    identifier: string
  ): PurchasesPackage | null {
    if (!offerings || !offerings.current) {
      return null;
    }

    return offerings.current.availablePackages.find(
      (pkg) => pkg.identifier === identifier
    ) || null;
  }

  /**
   * Find package by product ID
   */
  findPackageByProductId(
    offerings: Offerings | null,
    productId: string
  ): PurchasesPackage | null {
    if (!offerings || !offerings.current) {
      return null;
    }

    return (
      offerings.current.availablePackages.find(
        (pkg) => pkg.product?.identifier === productId
      ) || null
    );
  }
}

export const revenueCatService = new RevenueCatService();

