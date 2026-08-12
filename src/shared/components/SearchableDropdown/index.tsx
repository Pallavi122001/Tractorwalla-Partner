import React, { useState, useMemo } from 'react';
import {
  View,
  Modal,
  FlatList,
  TouchableOpacity,
  TextInput,
  Dimensions,
  SafeAreaView,
} from 'react-native';
import Text from '../Text';
import { useTheme, type AppTheme } from '@theme';
import { KeyboardArrowUpIcon, SearchIcon } from '@assets/icons';
import { styles } from './styles';
export interface SearchableDropdownOption {
  label: string;
  value: any;
}

interface SearchableDropdownProps {
  label?: string;
  placeholder?: string;
  searchPlaceholder?: string;
  options: SearchableDropdownOption[];
  selectedValue?: any;
  onSelect: (option: SearchableDropdownOption) => void;
  required?: boolean;
  disabled?: boolean;
  error?: string;
}

const SearchableDropdown: React.FC<SearchableDropdownProps> = ({
  label,
  placeholder = 'Select option',
  searchPlaceholder = 'Search...',
  options = [],
  selectedValue,
  onSelect,
  required = false,
  disabled = false,
  error,
}) => {
  const { theme } = useTheme();
  const [modalVisible, setModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const selectedOption = useMemo(() => {
    return options.find((opt) => opt.value === selectedValue);
  }, [options, selectedValue]);

  const filteredOptions = useMemo(() => {
    if (!searchQuery) return options;
    return options.filter((opt) =>
      opt.label.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [options, searchQuery]);

  const handleSelect = (option: SearchableDropdownOption) => {
    onSelect(option);
    setSearchQuery('');
    setModalVisible(false);
  };

  const handleOpen = () => {
    if (disabled) return;
    setSearchQuery('');
    setModalVisible(true);
  };

  return (
    <View style={styles.container}>
      {label && (
        <Text style={styles.label}>
          {label}
          {required && <Text style={{ color: theme.colors.error }}> *</Text>}
        </Text>
      )}

      <TouchableOpacity
        style={[
          styles.button,
          {
            borderColor: error
              ? theme.colors.error
              : modalVisible
                ? theme.colors.primary
                : theme.colors.borderLight,
            backgroundColor: disabled ? theme.colors.gray100 : theme.colors.white,
          },
        ]}
        onPress={handleOpen}
        disabled={disabled}
      >
        <Text
          style={[
            styles.buttonText,
            !selectedOption && { color: theme.colors.gray400 },
          ]}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </Text>
        <View style={modalVisible && styles.arrowUp}>
          <KeyboardArrowUpIcon size={16} color={theme.colors.gray400} />
        </View>
      </TouchableOpacity>

      {error && <Text style={styles.errorText}>{error}</Text>}

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalBackground}
            activeOpacity={1}
            onPress={() => setModalVisible(false)}
          />
          <View style={[styles.modalContent, { backgroundColor: theme.colors.white }]}>
            <SafeAreaView style={styles.safeArea}>
              <View style={styles.header}>
                <Text variant="semiBold" size={16} color={theme.colors.gray900}>
                  {label ? `Select ${label}` : 'Select Option'}
                </Text>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => setModalVisible(false)}
                >
                  <Text variant="medium" size={18} color={theme.colors.gray500}>✕</Text>
                </TouchableOpacity>
              </View>

              <View style={[styles.searchContainer, { borderColor: theme.colors.borderLight }]}>
                <SearchIcon size={16} color={theme.colors.gray400} style={{ marginRight: 6 }} />
                <TextInput
                  placeholder={searchPlaceholder}
                  placeholderTextColor={theme.colors.gray400}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  style={[styles.searchInput, { color: theme.colors.gray900 }]}
                  autoCapitalize="none"
                  autoCorrect={false}
                  numberOfLines={1}
                  multiline={false}
                />
                {searchQuery.length > 0 && (
                  <TouchableOpacity onPress={() => setSearchQuery('')}>
                    <Text style={styles.clearSearch}>✕</Text>
                  </TouchableOpacity>
                )}
              </View>

              <FlatList
                data={filteredOptions}
                keyExtractor={(item, index) => `${item.value}-${index}`}
                contentContainerStyle={styles.listContent}
                renderItem={({ item }) => {
                  const isSelected = item.value === selectedValue;
                  return (
                    <TouchableOpacity
                      style={[
                        styles.itemRow,
                        { borderBottomColor: theme.colors.gray100 },
                      ]}
                      onPress={() => handleSelect(item)}
                    >
                      <Text
                        variant={isSelected ? 'medium' : 'regular'}
                        size={14}
                        color={isSelected ? theme.colors.primary : theme.colors.gray800}
                      >
                        {item.label}
                      </Text>
                      <View
                        style={[
                          styles.radioCircle,
                          { borderColor: theme.colors.borderLight },
                          isSelected && {
                            borderColor: theme.colors.primary,
                            backgroundColor: theme.colors.primary,
                          },
                        ]}
                      >
                        {isSelected && <View style={styles.radioDot} />}
                      </View>
                    </TouchableOpacity>
                  );
                }}
                ListEmptyComponent={
                  <View style={styles.emptyContainer}>
                    <Text variant="regular" size={14} color={theme.colors.gray400}>
                      No options found
                    </Text>
                  </View>
                }
              />
            </SafeAreaView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const SCREEN_HEIGHT = Dimensions.get('window').height;



export default SearchableDropdown;
