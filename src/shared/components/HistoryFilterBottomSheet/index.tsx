import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Text, GlobalBottomSheet, View, TouchableOpacity, DatePicker } from '@components';
import { useTheme, AppTheme } from '@theme';
import { createStyles } from './styles';

interface HistoryFilterBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (filter: string, dateRange?: { start: Date | null, end: Date | null }, filterValue?: string) => void;
  selectedFilter?: string;
}

const HistoryFilterBottomSheet: React.FC<HistoryFilterBottomSheetProps> = ({
  visible,
  onClose,
  onSelect,
  selectedFilter,
}) => {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation();
  const [datePickerVisible, setDatePickerVisible] = useState(false);

  const filterOptions = [
    { label: t('common.filters.last7Days', 'Last 7 days'), value: 'last7days' },
    { label: t('common.filters.last30Days', 'Last 30 days'), value: 'last30days' },
    { label: t('common.filters.thisMonth', 'This Month'), value: 'thisMonth' },
    { label: t('common.filters.lastMonth', 'Last Month'), value: 'lastMonth' },
    { label: t('common.filters.dateRange', 'Date Range'), value: 'dateRange' },
  ];

  const handleSelect = (option: typeof filterOptions[0]) => {
    if (option.value === 'dateRange') {
      setDatePickerVisible(true);
    } else {
      onSelect(option.label, undefined, option.value);
      onClose();
    }
  };

  const handleDateApply = (start: Date | null, end: Date | null) => {
    onSelect('Date Range', { start, end }, 'dateRange');
    setDatePickerVisible(false);
    onClose();
  };

  return (
    <>
      <GlobalBottomSheet
        visible={visible}
        onClose={onClose}
        title={t('common.filters.title', 'Filters')}
      >
        <View style={styles.container}>
          {filterOptions.map((option) => {
            const isSelected = selectedFilter === option.label;
            return (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.optionItem,
                  isSelected && { backgroundColor: theme.colors.gray100 }
                ]}
                onPress={() => handleSelect(option)}
              >
                <Text
                  variant={isSelected ? 'semiBold' : 'regular'}
                  size={14}
                  color={isSelected ? theme.colors.textPrimary : theme.colors.gray600}
                >
                  {option.label}
                </Text>
                {isSelected && <Text color={theme.colors.DeepGreen}>✓</Text>}
              </TouchableOpacity>
            );
          })}
        </View>
      </GlobalBottomSheet>

      <DatePicker
        visible={datePickerVisible}
        onClose={() => setDatePickerVisible(false)}
        onApply={handleDateApply}
        mode="range"
      />
    </>
  );
};



export default HistoryFilterBottomSheet;
