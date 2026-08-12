import React, { useState } from 'react';
import { ScrollView, TouchableOpacity, LayoutAnimation, Platform, UIManager, RefreshControl } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@theme';
import { ScreenWrapper, SecondaryHeader, View, Text, Loader, EmptyState } from '@components';
import { useAuthStore } from '@store/useAuthStore';
import { KeyboardArrowUpIcon, FaqIcon } from '@assets/icons';
import { useSupplierFaqs, useServiceEngineerFaqs } from '@hooks';
import { FAQItem } from '../../../../shared/types';
import { createStyles } from './styles';

if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

const FAQScreen = ({ navigation }: any) => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const styles = createStyles(theme);
  const user = useAuthStore(state => state.user);

  const isSupplier = user?.role?.toLowerCase() === 'supplier';

  const {
    data: supplierFaqResponse,
    isLoading: isSupplierLoading,
    isPending: isSupplierPending,
    isFetching: isSupplierFetching,
    refetch: refetchSupplier,
  } = useSupplierFaqs(isSupplier);

  const {
    data: engineerFaqResponse,
    isLoading: isEngineerLoading,
    isPending: isEngineerPending,
    isFetching: isEngineerFetching,
    refetch: refetchEngineer,
  } = useServiceEngineerFaqs(!isSupplier);

  const isLoading = isSupplier
    ? isSupplierLoading || isSupplierPending || (!supplierFaqResponse && isSupplierFetching)
    : isEngineerLoading || isEngineerPending || (!engineerFaqResponse && isEngineerFetching);

  const faqData = isSupplier ? supplierFaqResponse?.faqs : engineerFaqResponse?.faqs;
  const faqList: FAQItem[] = Array.isArray(faqData) ? faqData : [];

  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    if (isSupplier) {
      await refetchSupplier();
    } else {
      await refetchEngineer();
    }
    setRefreshing(false);
  };

  const toggleExpand = (index: number) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    if (expandedIndex === index) {
      setExpandedIndex(null);
    } else {
      setExpandedIndex(index);
    }
  };

  return (
    <ScreenWrapper style={styles.container}>
      <SecondaryHeader
        title={t('main.profile.faq', 'FAQs')}
        onBack={() => navigation.goBack()}
      />

      {isLoading && !refreshing ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Loader inline visible={true} message={t('main.profile.loadingFaqs', 'Loading FAQs...')} />
        </View>
      ) : !isLoading && faqList.length === 0 ? (
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', alignItems: 'center' }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={theme.colors.DeepGreen}
              colors={[theme.colors.DeepGreen]}
            />
          }
        >
          <EmptyState
            icon={<FaqIcon size={64} color={theme.colors.gray300} />}
            title={t('main.profile.noFaqsFound', 'No FAQs Found')}
            subtitle={t('main.profile.noFaqsSubtitle', 'Check back later for updated questions and answers.')}
          />
        </ScrollView>
      ) : (
        <ScrollView
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={theme.colors.DeepGreen}
              colors={[theme.colors.DeepGreen]}
            />
          }
        >
          {faqList.map((item, index) => {
            const isExpanded = expandedIndex === index;
            return (
              <View key={item.id || index} style={styles.faqCard}>
                <TouchableOpacity
                  activeOpacity={0.7}
                  style={styles.faqHeader}
                  onPress={() => toggleExpand(index)}
                >
                  <Text style={styles.questionText}>{item.question}</Text>
                  <View
                    style={[
                      styles.iconWrapper,
                      { transform: [{ rotate: isExpanded ? '180deg' : '0deg' }] }
                    ]}
                  >
                    <KeyboardArrowUpIcon size={14} color={theme.colors.gray600} />
                  </View>
                </TouchableOpacity>

                {isExpanded && (
                  <View style={styles.faqAnswerContainer}>
                    <Text style={styles.answerText}>{item.answer}</Text>
                  </View>
                )}
              </View>
            );
          })}
        </ScrollView>
      )}
    </ScreenWrapper>
  );
};

export default FAQScreen;
