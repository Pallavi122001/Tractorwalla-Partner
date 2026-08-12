import React, { useState } from 'react';
import { ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { ScreenWrapper, View, Text, SecondaryHeader, EmptyState, Loader, Shimmer } from '@components';
import { useTheme, useThemedStyles } from '@theme';
import { useTranslation } from 'react-i18next';
import { CloseIcon, CheckedIcon, PendingIcon, ApprovedIcon, WalletIcon } from '@assets/icons';
import { createStyles } from './styles';
import { usePayoutRequests } from '../../../../shared/hooks/useWallet';
import { formatFullDateTime } from '@utils';


const PayoutStatusScreen = ({ navigation }: any) => {
  const { theme } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedId(prev => (prev === id ? null : id));
  };

  const tabs = ['All', 'Pending', 'Approved', 'Credit', 'Rejected'];

  const statusParam = activeTab === 'All' ? undefined : activeTab === 'Credit' ? 'credited' : activeTab.toLowerCase();

  const { data, isLoading, refetch, isRefetching } = usePayoutRequests({
    status: statusParam,
    page: 1,
    limit: 10,
  });

  const apiPayouts = data?.payouts || [];

  const getStatusColor = (type: string) => {
    switch (type) {
      case 'rejected':
        return theme.colors.errorRed;
      default:
        return theme.colors.success;
    }
  };

  const renderStatusIcon = (type: string) => {
    switch (type) {
      case 'pending':
        return <PendingIcon size={16} color={theme.colors.GoldenYellow} />;
      case 'approved':
        return <ApprovedIcon size={16} color={theme.colors.AzureBlue} />;
      case 'credit':
      case 'credited':
        return <CheckedIcon size={16} color={theme.colors.success} />;
      case 'rejected':
        return <CloseIcon size={16} color={theme.colors.errorRed} />;
      default:
        return <CheckedIcon size={16} color={theme.colors.success} />;
    }
  };

  return (
    <ScreenWrapper>
      <SecondaryHeader title={t('main.wallet.payoutStatus.title', 'Payout Status')}
        onBack={() => navigation.goBack()} />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={styles.tabBar}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.activeTab]}
            onPress={() => setActiveTab(tab)}
          >
            <Text
              size={12}
              variant={activeTab === tab ? 'medium' : 'medium'}
              color={activeTab === tab ? theme.colors.white : theme.colors.primaryRed}
            >
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            colors={[theme.colors.DeepGreen]}
            tintColor={theme.colors.DeepGreen}
          />
        }
      >
        {isLoading ? (
          <View style={{ gap: 12, paddingHorizontal: 16 }}>
            {[1, 2, 3, 4, 5].map((i) => (
              <View key={i} style={[styles.payoutCard, { padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: theme.colors.white, borderRadius: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 3, elevation: 2 }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <Shimmer width={36} height={36} borderRadius={18} />
                  <View style={{ gap: 6 }}>
                    <Shimmer width={80} height={16} borderRadius={4} />
                    <Shimmer width={100} height={12} borderRadius={4} />
                  </View>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 6 }}>
                  <Shimmer width={60} height={12} borderRadius={4} />
                  <Shimmer width={80} height={16} borderRadius={4} />
                </View>
              </View>
            ))}
          </View>
        ) : apiPayouts.length === 0 ? (
          <View style={{ paddingVertical: 40, alignItems: 'center', justifyContent: 'center' }}>
            <EmptyState
              icon={<WalletIcon size={48} color={theme.colors.gray300} />}
              title={t('main.wallet.payoutStatus.noRequests', 'No Payout Requests')}
            // subtitle={t('main.wallet.payoutStatus.noRequestsDesc', 'No payout requests match the selected status.')}
            />
          </View>
        ) : (
          <View style={styles.list}>
            {apiPayouts.map((req, index) => {
              const type = req.status || 'pending';
              const statusLabel = type === 'credited' ? 'Credited' : type.charAt(0).toUpperCase() + type.slice(1);
              const idStr = req.payoutId ? req.payoutId : (req._id ? `ID: ${req._id.substring(req._id.length - 6).toUpperCase()}` : 'N/A');

              const timeStr = formatFullDateTime(req.requestedAt || req.createdAt) || 'N/A';


              return (
                <TouchableOpacity
                  key={index}
                  style={[styles.payoutCard, { flexDirection: 'column', alignItems: 'stretch' }]}
                  activeOpacity={0.8}
                  onPress={() => toggleExpand(idStr)}
                >
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <View style={styles.cardLeft}>
                      <View style={[styles.iconContainer, styles[`${type}Icon` as keyof typeof styles]]}>
                        {renderStatusIcon(type)}
                      </View>
                      <View style={styles.payoutInfo}>
                        <Text variant="medium" size={14} color={theme.colors.textPrimary}>{statusLabel}</Text>
                        <Text size={11} color={theme.colors.gray500}>{timeStr}</Text>
                        {req.transactionId ? (
                          <Text size={11} color={theme.colors.gray500}>Txn ID: {req.transactionId}</Text>
                        ) : null}
                      </View>
                    </View>
                    <View style={styles.cardRight}>
                      <Text size={11} color={theme.colors.gray500}>{idStr}</Text>
                      <Text variant="medium" size={14} color={getStatusColor(type)}>
                        {type === 'rejected' ? '' : '+ '}₹{req.amount?.toFixed(2) || '0.00'}
                      </Text>
                    </View>
                  </View>

                  {expandedId === idStr && (
                    <View style={{ marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: theme.colors.gray100 }}>
                      <Text variant="medium" size={12} color={theme.colors.textPrimary} style={{ marginBottom: 8 }}>Payout Details</Text>

                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                        <Text size={11} color={theme.colors.gray500}>Method:</Text>
                        <Text size={11} color={theme.colors.textPrimary}>{req.preferredMethod === 'upi' ? 'UPI' : 'Bank Account'}</Text>
                      </View>

                      {req.preferredMethod === 'bank' && req.bankDetails && (
                        <>
                          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                            <Text size={11} color={theme.colors.gray500}>Bank Name:</Text>
                            <Text size={11} color={theme.colors.textPrimary}>{req.bankDetails.bankName}</Text>
                          </View>
                          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                            <Text size={11} color={theme.colors.gray500}>Account No:</Text>
                            <Text size={11} color={theme.colors.textPrimary}>{req.bankDetails.accountNumber}</Text>
                          </View>
                          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                            <Text size={11} color={theme.colors.gray500}>IFSC:</Text>
                            <Text size={11} color={theme.colors.textPrimary}>{req.bankDetails.ifscCode}</Text>
                          </View>
                        </>
                      )}

                      {req.preferredMethod === 'upi' && req.upiDetails && (
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                          <Text size={11} color={theme.colors.gray500}>UPI ID:</Text>
                          <Text size={11} color={theme.colors.textPrimary}>{req.upiDetails.upiId}</Text>
                        </View>
                      )}

                      {req.adminRemarks ? (
                        <View style={{ marginTop: 6, padding: 8, backgroundColor: theme.colors.backgroundTertiary || '#F5F5F5', borderRadius: 6 }}>
                          <Text size={10} color={theme.colors.gray500} style={{ marginBottom: 2 }}>Admin Remarks:</Text>
                          <Text size={11} color={theme.colors.textPrimary}>{req.adminRemarks}</Text>
                        </View>
                      ) : null}
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>
    </ScreenWrapper>
  );
};


export default PayoutStatusScreen;

