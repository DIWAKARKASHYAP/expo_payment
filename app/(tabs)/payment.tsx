import { Alert, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { PaymentComponent } from '@/components/payment-component';
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { revenueCatService } from '@/services/revenuecat-service';
import { PurchasesPackage } from 'react-native-purchases';
import { useState } from 'react';

export default function PaymentScreen() {
  const [isRestoring, setIsRestoring] = useState(false);

  const handleSelectPlan = async (plan: 'weekly' | 'monthly', packageToPurchase: PurchasesPackage) => {
    try {
      // Purchase the package through RevenueCat
      const customerInfo = await revenueCatService.purchasePackage(packageToPurchase);
      
      // Check if purchase was successful
      if (customerInfo.entitlements.active.length > 0) {
        Alert.alert(
          'Success!',
          `Your ${plan} subscription is now active. Thank you for your purchase!`,
          [{ text: 'OK' }]
        );
      } else {
        Alert.alert('Purchase Complete', 'Your purchase has been processed.');
      }
    } catch (error: any) {
      if (error.message === 'Purchase was cancelled') {
        // User cancelled, don't show error
        return;
      }
      Alert.alert('Purchase Failed', error.message || 'An error occurred during purchase. Please try again.');
    }
  };

  const handleRestorePurchases = async () => {
    try {
      setIsRestoring(true);
      const customerInfo = await revenueCatService.restorePurchases();
      
      if (customerInfo.entitlements.active.length > 0) {
        Alert.alert(
          'Purchases Restored',
          'Your previous purchases have been restored successfully!'
        );
      } else {
        Alert.alert(
          'No Purchases Found',
          'We couldn\'t find any previous purchases to restore.'
        );
      }
    } catch (error: any) {
      Alert.alert('Restore Failed', error.message || 'Failed to restore purchases. Please try again.');
    } finally {
      setIsRestoring(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <ThemedView style={styles.wrapper}>
        <PaymentComponent onSelectPlan={handleSelectPlan} />
        
        <TouchableOpacity
          style={styles.restoreButton}
          onPress={handleRestorePurchases}
          disabled={isRestoring}>
          <ThemedText style={styles.restoreButtonText}>
            {isRestoring ? 'Restoring...' : 'Restore Purchases'}
          </ThemedText>
        </TouchableOpacity>
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    flexGrow: 1,
  },
  wrapper: {
    flex: 1,
    paddingTop: 20,
  },
  restoreButton: {
    marginTop: 20,
    marginBottom: 20,
    padding: 12,
    alignItems: 'center',
  },
  restoreButtonText: {
    fontSize: 16,
    opacity: 0.7,
    textDecorationLine: 'underline',
  },
});

