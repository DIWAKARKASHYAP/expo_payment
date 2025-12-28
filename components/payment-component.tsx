import { PRODUCT_IDS } from '@/constants/revenuecat';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { revenueCatService } from '@/services/revenuecat-service';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, TouchableOpacity, View } from 'react-native';
import { PurchasesPackage } from 'react-native-purchases';
import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

type SubscriptionPlan = 'weekly' | 'monthly';

interface PlanData {
  price: number;
  period: string;
  description: string;
  package?: PurchasesPackage;
  priceString?: string;
}

interface PaymentComponentProps {
  onSelectPlan?: (plan: SubscriptionPlan, packageToPurchase: PurchasesPackage) => void;
  onPurchaseComplete?: () => void;
}

export function PaymentComponent({ onSelectPlan, onPurchaseComplete }: PaymentComponentProps) {
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan>('monthly');
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const colorScheme = useColorScheme();
  const tintColor = Colors[colorScheme ?? 'light'].tint;

  const [plans, setPlans] = useState<Record<SubscriptionPlan, PlanData>>({
    weekly: {
      price: 9,
      period: 'Weekly',
      description: 'Billed every week',
    },
    monthly: {
      price: 29,
      period: 'Monthly',
      description: 'Billed every month',
    },
  });

  useEffect(() => {
    loadOfferings();
  }, []);

  const loadOfferings = async () => {
    try {
      setLoading(true);
      const offerings = await revenueCatService.getOfferings();

      if (offerings && offerings.current) {
        const updatedPlans: Record<SubscriptionPlan, PlanData> = {
          weekly: {
            price: 9,
            period: 'Weekly',
            description: 'Billed every week',
          },
          monthly: {
            price: 29,
            period: 'Monthly',
            description: 'Billed every month',
          },
        };

        const weeklyPackage = revenueCatService.findPackageByProductId(
          offerings,
          PRODUCT_IDS.WEEKLY
        );
        if (weeklyPackage && weeklyPackage.product) {
          updatedPlans.weekly = {
            price: weeklyPackage.product.price,
            period: 'Weekly',
            description: 'Billed every week',
            package: weeklyPackage,
            priceString: weeklyPackage.product.priceString,
          };
        }

        const monthlyPackage = revenueCatService.findPackageByProductId(
          offerings,
          PRODUCT_IDS.MONTHLY
        );
        if (monthlyPackage && monthlyPackage.product) {
          updatedPlans.monthly = {
            price: monthlyPackage.product.price,
            period: 'Monthly',
            description: 'Billed every month',
            package: monthlyPackage,
            priceString: monthlyPackage.product.priceString,
          };
        }

        if (!weeklyPackage && !monthlyPackage && offerings.current.availablePackages.length > 0) {
          const packages = offerings.current.availablePackages;
          if (packages[0] && packages[0].product) {
            updatedPlans.weekly = {
              price: packages[0].product.price,
              period: 'Weekly',
              description: packages[0].product.description || 'Billed every week',
              package: packages[0],
              priceString: packages[0].product.priceString,
            };
          }
          if (packages[1] && packages[1].product) {
            updatedPlans.monthly = {
              price: packages[1].product.price,
              period: 'Monthly',
              description: packages[1].product.description || 'Billed every month',
              package: packages[1],
              priceString: packages[1].product.priceString,
            };
          }
        }

        setPlans(updatedPlans);
      }
    } catch (error) {
      console.error('Error loading offerings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPlan = (plan: SubscriptionPlan) => {
    setSelectedPlan(plan);
  };

  const handlePurchase = async () => {
    const selectedPlanData = plans[selectedPlan];
    
    if (!selectedPlanData.package) {
      Alert.alert('Error', 'Package not available. Please check your RevenueCat configuration.');
      return;
    }

    try {
      setPurchasing(true);
      await onSelectPlan?.(selectedPlan, selectedPlanData.package);
    } catch (error) {
      console.error('Purchase error:', error);
    } finally {
      setPurchasing(false);
    }
  };

  if (loading) {
    return (
      <ThemedView style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color={tintColor} />
        <ThemedText style={styles.loadingText}>Loading plans...</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <View style={styles.headerSection}>
        <ThemedText type="title" style={styles.title}>
          Choose Your Plan
        </ThemedText>
        <ThemedText style={styles.subtitle}>
          Unlock premium features and enhance your experience
        </ThemedText>
      </View>

      <ThemedView style={styles.plansContainer}>
        {/* Weekly Plan */}
        <Pressable
          onPress={() => handleSelectPlan('weekly')}
          style={({ pressed }) => [
            styles.planCard,
            styles.weeklyCard,
            selectedPlan === 'weekly' && {
              borderColor: tintColor,
              borderWidth: 2.5,
              backgroundColor: colorScheme === 'dark' ? 'rgba(10, 126, 164, 0.15)' : 'rgba(10, 126, 164, 0.08)',
            },
            pressed && styles.planCardPressed,
          ]}>
          <View style={styles.planContent}>
            <View style={styles.planHeader}>
              <ThemedText type="subtitle" style={styles.planPeriod}>
                {plans.weekly.period}
              </ThemedText>
            </View>
            
            <View style={styles.priceContainer}>
              {plans.weekly.priceString ? (
                <ThemedText type="title" style={styles.price}>
                  {plans.weekly.priceString}
                </ThemedText>
              ) : (
                <>
                  <ThemedText style={styles.currency}>$</ThemedText>
                  <ThemedText type="title" style={styles.price}>
                    {plans.weekly.price}
                  </ThemedText>
                  <ThemedText style={styles.periodText}>/week</ThemedText>
                </>
              )}
            </View>
            
            <ThemedText style={styles.description}>{plans.weekly.description}</ThemedText>
            
            {selectedPlan === 'weekly' && (
              <View style={[styles.checkmark, { backgroundColor: tintColor }]}>
                <ThemedText style={styles.checkmarkText}>✓</ThemedText>
              </View>
            )}
          </View>
        </Pressable>

        {/* Monthly Plan - Recommended */}
        <Pressable
          onPress={() => handleSelectPlan('monthly')}
          style={({ pressed }) => [
            styles.planCard,
            styles.monthlyCard,
            selectedPlan === 'monthly' && {
              borderColor: tintColor,
              borderWidth: 2.5,
              backgroundColor: colorScheme === 'dark' ? 'rgba(10, 126, 164, 0.15)' : 'rgba(10, 126, 164, 0.08)',
            },
            pressed && styles.planCardPressed,
          ]}>
          <View style={[styles.recommendedBadge, { backgroundColor: tintColor }]}>
            <ThemedText style={styles.recommendedText}>RECOMMENDED</ThemedText>
          </View>
          
          <View style={styles.planContent}>
            <View style={styles.planHeader}>
              <ThemedText type="subtitle" style={styles.planPeriod}>
                {plans.monthly.period}
              </ThemedText>
            </View>
            
            <View style={styles.priceContainer}>
              {plans.monthly.priceString ? (
                <ThemedText type="title" style={styles.price}>
                  {plans.monthly.priceString}
                </ThemedText>
              ) : (
                <>
                  <ThemedText style={styles.currency}>$</ThemedText>
                  <ThemedText type="title" style={styles.price}>
                    {plans.monthly.price}
                  </ThemedText>
                  <ThemedText style={styles.periodText}>/month</ThemedText>
                </>
              )}
            </View>
            
            <ThemedText style={styles.description}>{plans.monthly.description}</ThemedText>
            
            <View style={styles.savingsBadge}>
              <ThemedText style={styles.savingsText}>💰 Save 19% compared to weekly</ThemedText>
            </View>
            
            {selectedPlan === 'monthly' && (
              <View style={[styles.checkmark, { backgroundColor: tintColor }]}>
                <ThemedText style={styles.checkmarkText}>✓</ThemedText>
              </View>
            )}
          </View>
        </Pressable>
      </ThemedView>

      <TouchableOpacity
        style={[
          styles.subscribeButton,
          { backgroundColor: tintColor },
          purchasing && styles.subscribeButtonDisabled,
        ]}
        onPress={handlePurchase}
        disabled={purchasing || !plans[selectedPlan].package}>
        {purchasing ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <ThemedText style={styles.subscribeButtonText}>
            {plans[selectedPlan].priceString
              ? `Subscribe for ${plans[selectedPlan].priceString}`
              : `Subscribe for $${plans[selectedPlan].price} USD`}
          </ThemedText>
        )}
      </TouchableOpacity>

      <ThemedText style={styles.disclaimer}>
        Cancel anytime. By subscribing, you agree to our Terms of Service.
      </ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingBottom: 32,
  },
  headerSection: {
    marginBottom: 32,
    alignItems: 'center',
  },
  title: {
    textAlign: 'center',
    marginBottom: 12,
    fontSize: 32,
    fontWeight: '700',
  },
  subtitle: {
    textAlign: 'center',
    fontSize: 16,
    opacity: 0.65,
    lineHeight: 22,
  },
  plansContainer: {
    gap: 14,
    marginBottom: 28,
  },
  planCard: {
    borderRadius: 20,
    padding: 24,
    borderWidth: 1.5,
    borderColor: 'rgba(128, 128, 128, 0.2)',
    position: 'relative',
    overflow: 'hidden',
  },
  planCardPressed: {
    opacity: 0.8,
  },
  weeklyCard: {
    marginTop: 0,
  },
  monthlyCard: {
    marginTop: 4,
    paddingTop: 36,
  },
  planContent: {
    gap: 12,
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  planPeriod: {
    fontSize: 20,
    fontWeight: '600',
  },
  recommendedBadge: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingVertical: 6,
    alignItems: 'center',
  },
  recommendedText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 2,
  },
  currency: {
    fontSize: 24,
    fontWeight: '700',
    opacity: 0.8,
  },
  price: {
    fontSize: 56,
    fontWeight: '800',
    lineHeight: 64,
  },
  periodText: {
    fontSize: 16,
    marginLeft: 6,
    opacity: 0.65,
    fontWeight: '500',
  },
  description: {
    fontSize: 14,
    opacity: 0.6,
    fontWeight: '500',
  },
  savingsBadge: {
    backgroundColor: 'rgba(76, 175, 80, 0.12)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    marginTop: 4,
  },
  savingsText: {
    color: '#4CAF50',
    fontSize: 13,
    fontWeight: '600',
  },
  checkmark: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    bottom: 16,
    right: 16,
  },
  checkmarkText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  subscribeButton: {
    borderRadius: 14,
    padding: 18,
    alignItems: 'center',
    marginTop: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  subscribeButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  subscribeButtonDisabled: {
    opacity: 0.6,
  },
  disclaimer: {
    textAlign: 'center',
    fontSize: 12,
    opacity: 0.55,
    marginTop: 20,
    lineHeight: 16,
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    opacity: 0.7,
  },
});