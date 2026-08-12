import React from 'react';
import { ViewStyle, TextStyle } from 'react-native';
import { View, Text } from '@components';
import { useTheme } from '@theme';
import { styles } from './styles';

interface RatingPriceRowProps {
  rating: string | number;
  price: string | number;
  mrp?: string | number;
  containerStyle?: ViewStyle;
  ratingTextStyle?: TextStyle;
  priceTextStyle?: TextStyle;
  mrpTextStyle?: TextStyle;
}

const RatingPriceRow: React.FC<RatingPriceRowProps> = ({
  rating,
  price,
  mrp,
  containerStyle,
  ratingTextStyle,
  priceTextStyle,
  mrpTextStyle,
}) => {
  const { theme } = useTheme();

  const formattedPrice = String(price).startsWith('₹') ? price : `₹${price}`;
  const cleanPrice = String(price).replace(/[^0-9.]/g, '');
  const cleanMrp = mrp ? String(mrp).replace(/[^0-9.]/g, '') : '';

  const showMrp = Boolean(mrp && cleanMrp && cleanMrp !== cleanPrice);
  const formattedMrp = mrp ? (String(mrp).startsWith('₹') ? mrp : `₹${mrp}`) : '';

  return (
    <View style={[styles.container, containerStyle]}>
      {rating ? (
        <View style={styles.ratingBox}>
          <Text color={theme.colors.GoldenYellow} size={14}>★</Text>
          <Text variant="semiBold" size={14} color={theme.colors.textPrimary} style={ratingTextStyle}>
            {rating}
          </Text>
        </View>
      ) : null}
      <View style={styles.priceContainer}>
        <Text variant="semiBold" size={14} color={theme.colors.black} style={priceTextStyle}>
          {formattedPrice}
        </Text>
        {showMrp && (
          <Text size={12} color={theme.colors.gray500} style={[styles.mrpText, mrpTextStyle]}>
            {formattedMrp}
          </Text>
        )}
      </View>
    </View>
  );
};



export default RatingPriceRow;

