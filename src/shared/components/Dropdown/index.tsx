import Text from '@components/Text';
import React, { useState, useRef } from 'react';
import {
  View,
  Modal,
  FlatList,
  ViewStyle,
  TextStyle,
  StyleProp,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { KeyboardArrowUpIcon } from '@assets/icons';
import { useThemedStyles } from '@theme/useThemedStyles';
import { useTheme, type AppTheme } from '@theme';
import { createStyles } from './styles';

// ─── Types ─────────────────────────────────────────

export interface DropdownOption {
  label: string;
  value: string | number | any;
  id?: string | number;
  icon?: React.ReactNode;
}

interface DropdownProps {
  options: DropdownOption[];
  selectedValue?: string | number;
  onSelect: (option: DropdownOption) => void;
  placeholder?: string;
  label?: string;
  required?: boolean;
  error?: string;
  containerStyle?: StyleProp<ViewStyle>;
  buttonStyle?: StyleProp<ViewStyle>;
  buttonTextStyle?: StyleProp<TextStyle>;
  dropdownStyle?: StyleProp<ViewStyle>;
  itemStyle?: StyleProp<ViewStyle>;
  itemTextStyle?: StyleProp<TextStyle>;
  activeItemStyle?: StyleProp<ViewStyle>;
  activeItemTextStyle?: StyleProp<TextStyle>;
  renderRightIcon?: () => React.ReactNode;
  leftIcon?: React.ReactNode;
  loading?: boolean;
  labelStyle?: StyleProp<TextStyle>;
  searchable?: boolean;
  searchPlaceholder?: string;
  onSearchTextChange?: (text: string) => void;
  searchValue?: string;
}

// ─── Component ─────────────────────────────────────

const Dropdown: React.FC<DropdownProps> = ({
  options,
  selectedValue,
  onSelect,
  placeholder = 'Select',
  label,
  required,
  error,
  containerStyle,
  buttonStyle,
  buttonTextStyle,
  dropdownStyle,
  itemStyle,
  itemTextStyle,
  activeItemStyle,
  activeItemTextStyle,
  renderRightIcon,
  leftIcon,
  loading = false,
  labelStyle,
  searchable,
  searchPlaceholder = 'Search...',
  onSearchTextChange,
  searchValue,
}) => {
  const { theme } = useTheme();
  const styles = useThemedStyles(createStyles);

  const [visible, setVisible] = useState(false);
  const [dropdownTop, setDropdownTop] = useState(0);
  const [dropdownLeft, setDropdownLeft] = useState(0);
  const [dropdownWidth, setDropdownWidth] = useState(0);

  const SCREEN_HEIGHT = Dimensions.get('window').height;
  const SCREEN_WIDTH = Dimensions.get('window').width;

  const buttonRef = useRef<any>(null);

  const selectedOption = options.find(opt => opt.value === selectedValue);

  const openDropdown = () => {
    buttonRef.current?.measure(
      (_fx: number, _fy: number, width: number, height: number, px: number, py: number) => {
        const dropdownHeight = Math.min(options.length * 44, 300);

        // Vertical
        const spaceBelow = SCREEN_HEIGHT - (py + height);
        const fitsBelow = spaceBelow >= dropdownHeight;

        const top = fitsBelow ? py + height + 4 : py - dropdownHeight - 4;

        // Horizontal
        const estimatedWidth = Math.max(width, 140);
        const overflowsRight = px + estimatedWidth > SCREEN_WIDTH;

        const left = overflowsRight
          ? SCREEN_WIDTH - estimatedWidth - 16
          : px;

        setDropdownTop(top);
        setDropdownLeft(left);
        setDropdownWidth(estimatedWidth);
      }
    );

    setVisible(true);
  };

  const closeDropdown = () => setVisible(false);

  const handleSelect = (option: DropdownOption) => {
    onSelect(option);
    closeDropdown();
  };

  const renderItem = ({ item }: { item: DropdownOption }) => {
    const isActive = item.value === selectedValue;

    return (
      <TouchableOpacity
        style={[
          styles.dropdownItem,
          isActive && styles.dropdownItemActive,
          itemStyle,
          isActive && activeItemStyle,
        ]}
        onPress={() => handleSelect(item)}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
          {item.icon && <View style={{ marginRight: 10, width: 80, height: 24 }}>{item.icon}</View>}
          <Text
            style={[
              styles.dropdownItemText,
              itemTextStyle,
              isActive && styles.dropdownItemTextActive,
              isActive && activeItemTextStyle,
            ]}
          >
            {item.label}
          </Text>
        </View>

        {isActive && <View style={styles.activeDot} />}
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {label && (
        <Text style={[styles.label, labelStyle]}>
          {label}
          {required && <Text style={{ color: theme.colors.error }}> *</Text>}
        </Text>
      )}

      {/* Button */}
      <TouchableOpacity
        ref={buttonRef}
        style={[
          styles.button,
          error && { borderColor: theme.colors.error },
          visible && { borderColor: theme.colors.primary },
          buttonStyle,
        ]}
        onPress={openDropdown}
      >
        {leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>}
        {selectedOption?.icon && <View style={{ marginRight: 8, width: 40, height: 24, alignItems: 'center', justifyContent: 'center' }}>{selectedOption.icon}</View>}

        <Text
          style={[
            styles.buttonText,
            !selectedOption && styles.placeholderText,
            buttonTextStyle,
          ]}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </Text>

        {loading ? (
          <ActivityIndicator size="small" color={theme.colors.primary} />
        ) : renderRightIcon ? (
          renderRightIcon()
        ) : (
          <View style={visible && styles.arrowUp}>
            <KeyboardArrowUpIcon size={16} color={theme.colors.gray400} />
          </View>
        )}
      </TouchableOpacity>

      {error && <Text style={styles.errorText}>{error}</Text>}

      {/* Modal */}
      <Modal transparent visible={visible} animationType="fade" statusBarTranslucent>
        <TouchableOpacity style={styles.backdrop} onPress={closeDropdown} />

        <View
          style={[
            styles.dropdownMenu,
            {
              top: dropdownTop,
              left: dropdownLeft,
              minWidth: dropdownWidth,
            },
            dropdownStyle,
          ]}
        >
          {searchable && (
            <View style={styles.searchContainer}>
              <TextInput
                style={styles.searchInput}
                placeholder={searchPlaceholder}
                placeholderTextColor={theme.colors.gray400}
                value={searchValue}
                onChangeText={onSearchTextChange}
                autoCapitalize="none"
                numberOfLines={1}
                multiline={false}
              />
            </View>
          )}
          <FlatList
            data={options}
            keyExtractor={(item, i) => (item.value || i).toString()}
            renderItem={renderItem}
            showsVerticalScrollIndicator={false}
          />
        </View>
      </Modal>
    </View>
  );
};

// ─── Styles ─────────────────────────────────────────



export default Dropdown;