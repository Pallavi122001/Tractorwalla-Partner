import React, { useState, useRef, useEffect } from 'react';
import { ScrollView, TouchableOpacity, TextInput, Modal, Animated, Easing, ActivityIndicator } from 'react-native';
import { ScreenWrapper, View, Text, SecondaryHeader, Button, WalletCard, Dropdown, EmptyState, Loader } from '@components';
import { useTheme, useThemedStyles } from '@theme';
import { useTranslation } from 'react-i18next';
import { createStyles } from './styles';
import { usePaymentDetails, useSetDefaultPaymentMethod, useRequestPayout } from '../../../../shared/hooks/useWallet';
import { useSupplierWalletBalance, useEngineerWalletBalance } from '@hooks';
import { useAuthStore } from '@store/useAuthStore';
import { useSnackbarStore } from '@store/useSnackbarStore';
import { formatFullDateTime } from '@utils';
import { WalletIcon } from '@assets/icons';


const DotsLoader = ({ color = '#4CAF50', size = 70 }: { color?: string; size?: number }) => {
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 1200,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
  }, [rotateAnim]);

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const dotRadius = size * 0.08;
  const radius = size * 0.35;
  const center = size / 2;

  const dots = Array.from({ length: 8 }).map((_, i) => {
    const angle = (i * Math.PI) / 4;
    const x = center + radius * Math.cos(angle) - dotRadius;
    const y = center + radius * Math.sin(angle) - dotRadius;
    const opacity = 0.2 + 0.8 * (i / 7);

    return (
      <Animated.View
        key={i}
        style={{
          position: 'absolute',
          left: x,
          top: y,
          width: dotRadius * 2,
          height: dotRadius * 2,
          borderRadius: dotRadius,
          backgroundColor: color,
          opacity: opacity,
        }}
      />
    );
  });

  return (
    <Animated.View style={{ width: size, height: size, transform: [{ rotate }] }}>
      {dots}
    </Animated.View>
  );
};

const WithdrawMoneyScreen = ({ navigation }: any) => {
  const { theme } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();
  const showSnackbar = useSnackbarStore(state => state.showSnackbar);
  const [amount, setAmount] = useState('');
  const [isViewAllVisible, setIsViewAllVisible] = useState(false);

  const user = useAuthStore(state => state.user);
  const isSupplier = user?.role === 'supplier';

  const { data: supplierBalance } = useSupplierWalletBalance(isSupplier);
  const { data: engineerBalance } = useEngineerWalletBalance(!isSupplier);
  const balanceVal = isSupplier
    ? (supplierBalance?.wallet?.walletBalance ?? 0)
    : (engineerBalance?.wallet?.walletBalance ?? 0);

  const { data: paymentResponse, isLoading } = usePaymentDetails();
  const setDefaultPaymentMethodMutation = useSetDefaultPaymentMethod();
  const requestPayoutMutation = useRequestPayout();

  const bankAccounts = paymentResponse?.bankAccounts || [];
  const upiIds = paymentResponse?.upiIds || [];

  const allMethods = [
    ...bankAccounts.map(b => ({ ...b, methodType: 'bank' as const, display: `${b.bankName} - *****${b.accountNumber?.slice(-4)}`, id: b._id, isDefault: b.isDefault })),
    ...upiIds.map(u => ({ ...u, methodType: 'upi' as const, display: u.upiId, id: u._id, isDefault: u.isDefault }))
  ];

  const defaultBank = allMethods.find(m => m.methodType === 'bank' && m.isDefault) || allMethods.find(m => m.methodType === 'bank');
  const defaultUpi = allMethods.find(m => m.methodType === 'upi' && m.isDefault) || allMethods.find(m => m.methodType === 'upi');

  const defaultMethodId = defaultBank?.id || defaultUpi?.id || (allMethods.length > 0 ? allMethods[0].id : '');
  const [selectedMethodId, setSelectedMethodId] = useState<string>('');

  useEffect(() => {
    if (defaultMethodId && !selectedMethodId) {
      setSelectedMethodId(defaultMethodId);
    }
  }, [defaultMethodId, selectedMethodId]);

  const selectedMethodObj = allMethods.find(m => m.id === selectedMethodId);

  const showcaseMethods = [defaultBank, defaultUpi].filter((m): m is any => m !== undefined);
  if (selectedMethodObj && !showcaseMethods.some(m => m?.id === selectedMethodId)) {
    const typeIndex = showcaseMethods.findIndex(m => m?.methodType === selectedMethodObj.methodType);
    if (typeIndex !== -1) {
      showcaseMethods[typeIndex] = selectedMethodObj;
    } else {
      showcaseMethods.push(selectedMethodObj);
    }
  }



  const handleRequestWithdrawal = () => {
    if (!selectedMethodObj) return;
    requestPayoutMutation.mutate(
      {
        amount: parseInt(amount) || 0,
        preferredMethod: selectedMethodObj.methodType,
      },
      {
        onSuccess: (data) => {
          const methodName = selectedMethodObj.methodType === 'bank' ? selectedMethodObj.bankName : 'UPI';
          const txnId = data?.transactionId || data?.request?.transactionId || null;
          const payoutId = data?.payoutId || data?.request?.payoutId || null;

          const formattedDate = formatFullDateTime(data?.request?.createdAt || new Date());


          showSnackbar({
            type: 'success',
            title: t('main.wallet.successMsg', 'Success'),
            description: data?.message || 'Payout request submitted successfully. Waiting for admin approval.',
          });

          setTimeout(() => {
            navigation.navigate('WithdrawalSuccess', {
              amount: parseInt(amount) || 0,
              transactionId: txnId,
              payoutId: payoutId,
              method: methodName,
              date: formattedDate,
            });
          }, 1000);
        },
        onError: (err: any) => {
          console.error("Payout request failed:", err);
        }
      }
    );
  };

  const quickAmounts = [100, 500, 1000, 1500, 2000];

  return (
    <ScreenWrapper>
      <SecondaryHeader title={t('main.wallet.withdrawTitle', 'Withdraw Money')}
        onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <WalletCard
          balance={balanceVal}
          minWithdrawal={200}
          showActions={false}
        />

        <View style={styles.inputSection}>
          <Text variant="medium" size={14} color={theme.colors.textPrimary}>{t('main.wallet.enterAmount', 'Enter Amount')}</Text>
          <View style={styles.inputContainer}>
            <Text size={20} variant="bold" color={theme.colors.textPrimary}>₹</Text>
            <View style={styles.verticalDivider} />
            <TextInput
              style={styles.input}
              placeholder="Enter amount"
              keyboardType="numeric"
              value={amount}
              onChangeText={(text) => setAmount(text.replace(/[^0-9]/g, ''))}
              maxLength={6}
              placeholderTextColor={theme.colors.gray300}
            />
          </View>
          <View style={styles.quickAmounts}>
            {quickAmounts.map((amt) => {
              const isActive = amount === amt.toString();
              return (
                <TouchableOpacity
                  key={amt}
                  style={[styles.amtChip, isActive && styles.activeAmtChip]}
                  onPress={() => setAmount(amt.toString())}
                >
                  <Text size={12} color={isActive ? theme.colors.white : theme.colors.textPrimary}>₹{amt}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.methodsSection}>
          <View style={styles.headerRow}>
            <Text variant="semiBold" size={14} color={theme.colors.textPrimary}>{t('main.wallet.transferTo', 'Transfer To')}</Text>
            {allMethods.length > 0 && (
              <TouchableOpacity onPress={() => setIsViewAllVisible(true)} style={styles.viewAllBtn}>
                <Text variant="medium" size={12} color={theme.colors.primary}>View All</Text>
              </TouchableOpacity>
            )}
          </View>

          {isLoading ? (
            <View style={{ marginVertical: 20, alignItems: 'center' }}>
              <Loader inline visible={true} size="small" />
            </View>
          ) : showcaseMethods.length > 0 ? (
            showcaseMethods.map((method) => {
              if (!method) return null;
              const isSelected = selectedMethodId === method.id;

              return (
                <TouchableOpacity
                  key={method.id}
                  style={[styles.methodItem, isSelected && styles.selectedMethod]}
                  onPress={() => setSelectedMethodId(method.id)}
                >
                  <View style={styles.radioCircle}>
                    {isSelected && <View style={styles.radioInner} />}
                  </View>
                  <View style={styles.methodInfo}>
                    <Text variant="medium" size={14} color={theme.colors.textPrimary}>
                      {method.methodType === 'bank' ? (method as any).bankName : 'UPI Transfer'}
                    </Text>
                    <Text size={12} color={theme.colors.gray500}>
                      {method.methodType === 'bank' ? `***** ${(method as any).accountNumber?.slice(-4)}` : (method as any).upiId}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })
          ) : (
            <View style={{ marginVertical: 10 }}>
              <EmptyState
                icon={<WalletIcon size={40} color={theme.colors.gray300} />}
                title={t('main.wallet.noMethods', 'No Methods Added')}
                subtitle={t('main.wallet.noMethodsDesc', 'Please add a payment method below to withdraw money.')}
                isFullScreen={false}
              />
            </View>
          )}

          <TouchableOpacity
            style={styles.addMethodBtn}
            onPress={() => navigation.navigate('WithdrawalMethods', { type: 'BANK' })}
          >
            <View style={styles.addCircle}><Text color={theme.colors.white}>+</Text></View>
            <Text variant="medium" size={14} color={theme.colors.textPrimary}>{t('main.wallet.addNewBank', 'Add New Bank Account')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.addMethodBtn, { marginTop: 10 }]}
            onPress={() => navigation.navigate('WithdrawalMethods', { type: 'UPI' })}
          >
            <View style={styles.addCircle}><Text color={theme.colors.white}>+</Text></View>
            <Text variant="medium" size={14} color={theme.colors.textPrimary}>{t('main.wallet.addNewUpi', 'Add New UPI ID')}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title={t('main.wallet.requestWithdrawal', 'Request Withdrawal')}
          onPress={handleRequestWithdrawal}
          disabled={!amount || parseInt(amount) <= 0 || !selectedMethodId || requestPayoutMutation.isPending}
        />
      </View>

      {/* Processing Loader Modal */}
      <Modal
        transparent={true}
        animationType="fade"
        visible={requestPayoutMutation.isPending}
        onRequestClose={() => { }}
      >
        <View style={styles.loaderOverlay}>
          <View style={styles.loaderCard}>
            <DotsLoader color={theme.colors.greenBtn || '#4CAF50'} size={70} />
            <Text style={styles.loaderText} variant="semiBold" size={20} color={theme.colors.textPrimary}>
              Processing request...
            </Text>
          </View>
        </View>
      </Modal>

      {/* View All Methods Modal */}
      <Modal
        transparent={true}
        animationType="slide"
        visible={isViewAllVisible}
        onRequestClose={() => setIsViewAllVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text variant="semiBold" size={18} color={theme.colors.textPrimary}>All Payment Methods</Text>
              <TouchableOpacity onPress={() => setIsViewAllVisible(false)} style={styles.closeBtn}>
                <Text size={16} color={theme.colors.gray500}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
              {allMethods.map(method => {
                const isSelected = selectedMethodId === method.id;
                return (
                  <TouchableOpacity
                    key={method.id}
                    style={[styles.methodItem, isSelected && styles.selectedMethod]}
                    onPress={() => {
                      setSelectedMethodId(method.id);
                      setDefaultPaymentMethodMutation.mutate({ type: method.methodType, id: method.id });
                      setIsViewAllVisible(false);
                    }}
                  >
                    <View style={styles.radioCircle}>
                      {isSelected && <View style={styles.radioInner} />}
                    </View>
                    <View style={styles.methodInfo}>
                      <Text variant="medium" size={14} color={theme.colors.textPrimary}>
                        {method.methodType === 'bank' ? (method as any).bankName : 'UPI Transfer'}
                      </Text>
                      <Text size={12} color={theme.colors.gray500}>
                        {method.methodType === 'bank' ? `***** ${(method as any).accountNumber?.slice(-4)}` : (method as any).upiId}
                      </Text>
                    </View>

                    {method.isDefault ? (
                      <View style={styles.defaultBadge}>
                        <Text size={12} color={theme.colors.successDeep}>Default</Text>
                      </View>
                    ) : (
                      <TouchableOpacity
                        style={styles.setDefaultBtn}
                        onPress={(e) => {
                          e.stopPropagation();
                          setDefaultPaymentMethodMutation.mutate({ type: method.methodType, id: method.id });
                          setIsViewAllVisible(false);
                        }}
                      >
                        <Text size={12} color={theme.colors.primary}>Set Default</Text>
                      </TouchableOpacity>
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScreenWrapper>
  );
};

export default WithdrawMoneyScreen;
