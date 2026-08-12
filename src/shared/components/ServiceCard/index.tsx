import { ViewStyle, StyleProp } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@theme';
import Text from '../Text';
import View from '../View';
import TouchableOpacity from '../TouchableOpacity';
import RatingPriceRow from '../RatingPriceRow';
import Image from '../Image';
import { CheckIcon, CartIcon, Tractor2Icon } from '@assets/icons';
import { createStyles } from './styles';
import { ImageFalbackImage } from '@assets/images';
import { EditIcon, DeleteIcon } from '@assets/icons';
import { getAbsoluteUrl } from '@utils/urlHelper';


interface ServiceCardProps {
  item: any;
  onPress: () => void;
  onBookPress?: () => void;
  containerStyle?: StyleProp<ViewStyle>;
  buttonTitle?: string;
  showButton?: boolean;
  isAdded?: boolean;
  quantity?: number;
  onQuantityChange?: (newQty: number) => void;
  onEdit?: () => void;
  onDelete?: () => void;
  statusText?: string;
  statusColor?: string;
  statusBgColor?: string;
}

const ServiceCard: React.FC<ServiceCardProps> = ({
  item,
  onPress,
  onBookPress,
  containerStyle,
  buttonTitle,
  showButton = true,
  isAdded = false,
  quantity,
  onQuantityChange,
  onEdit,
  onDelete,
  statusText,
  statusColor,
  statusBgColor,
}) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const styles = createStyles(theme);

  const isPressable = typeof onPress === 'function' && onPress.toString() !== '() => {}' && onPress.toString() !== '() => {\n}' && onPress.toString() !== '() => {\n  }';

  const ContainerComponent = isPressable ? TouchableOpacity : View;
  const containerProps = isPressable ? { onPress, activeOpacity: 0.8 } : {};

  return (
    <ContainerComponent style={[styles.serviceCard, containerStyle]} {...containerProps}>
      <View style={styles.serviceLeft}>
        <Text variant="semiBold" size={14} color={theme.colors.textPrimary} style={styles.serviceTitle}>
          {item.title}
        </Text>
        {!!item.description && typeof item.description === 'string' && item.description.trim() ? (
          <View style={styles.bulletRow}>
            <CheckIcon size={15} color={theme.colors.DeepGreen} />
            <Text size={12} color={theme.colors.black} style={styles.bulletText}>
              {item.description}
            </Text>
          </View>
        ) : null}
        {(
          (Array.isArray(item.includes) && item.includes.length > 0)
            ? item.includes
            : (Array.isArray(item.bullets) && item.bullets.length > 0)
            ? item.bullets
            : (Array.isArray(item.features) && item.features.length > 0)
            ? item.features
            : []
        )?.slice(0, 5).map((bullet: string, idx: number) => (
          <View key={idx} style={styles.bulletRow}>
            <CheckIcon size={15} color={theme.colors.DeepGreen} />
            <Text size={12} color={theme.colors.black} style={styles.bulletText}>
              {bullet}
            </Text>
          </View>
        ))}
        {item.tractorModel && (
          <View style={[styles.bulletRow, { marginTop: 4, alignItems: 'center' }]}>
            {item.brandLogoUrl ? (
              <Image
                source={{ uri: getAbsoluteUrl(item.brandLogoUrl) }}
                style={{ width: 16, height: 16, marginRight: 6 }}
                resizeMode="contain"
              />
            ) : (
              <Tractor2Icon size={16} color={theme.colors.DeepGreen} style={{ marginRight: 6 }} />
            )}
            <Text variant="bold" size={12} color={theme.colors.textPrimary} style={{ flex: 1 }}>
              {item.tractorModel}
            </Text>
          </View>
        )}
        <View style={styles.kitFooter}>
          {item.price ? (
            <RatingPriceRow
              rating={item.rating}
              price={item.price}
              mrp={item.strikePrice || item.mrp}
            />
          ) : null}
          {statusText ? (
            <View style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              marginTop: 8,
              backgroundColor: statusBgColor || theme.colors.gray50,
              paddingHorizontal: 8,
              paddingVertical: 4,
              borderRadius: 20,
              alignSelf: 'flex-start'
            }}>
              <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: statusColor || theme.colors.gray400 }} />
              <Text size={11} variant="medium" color={statusColor || theme.colors.gray500}>{statusText}</Text>
            </View>
          ) : null}
        </View>
      </View>
      <View style={styles.serviceRight}>
        <View style={[styles.imageContainer, isAdded && styles.imageContainerAdded]}>
          {(() => {
            if (!item.image) {
              return (
                <Image
                  source={ImageFalbackImage}
                  style={{ width: 90, height: 80, borderRadius: 8 }}
                  resizeMode="cover"
                />
              );
            }
            if (typeof item.image === 'string') {
              const fullUrl = getAbsoluteUrl(item.image);
              return (
                <Image
                  source={{ uri: fullUrl }}
                  style={{ width: 90, height: 80, borderRadius: 8 }}
                  resizeMode="cover"
                />
              );
            }
            if (typeof item.image === 'object' && item.image !== null) {
              if ('uri' in item.image && item.image.uri && typeof item.image.uri === 'string') {
                const fullUrl = getAbsoluteUrl(item.image.uri);
                return (
                  <Image
                    source={{ uri: fullUrl }}
                    style={{ width: 90, height: 80, borderRadius: 8 }}
                    resizeMode="cover"
                  />
                );
              }
              if (typeof item.image === 'number') {
                return (
                  <Image
                    source={item.image}
                    style={{ width: 90, height: 80, borderRadius: 8 }}
                    resizeMode="cover"
                  />
                );
              }
              if (typeof item.image === 'function') {
                const ImageComponent = item.image;
                return <ImageComponent width={90} height={80} style={styles.serviceImage} />;
              }
            }
            return (
              <Image
                source={ImageFalbackImage}
                style={{ width: 90, height: 80, borderRadius: 8 }}
                resizeMode="cover"
              />
            );
          })()}
        </View>
        {item.qty && (
          <View style={styles.qtyContainer}>
            <Text size={13} color={theme.colors.textPrimary} variant="medium">
              {t('main.profile.qty')} : {item.qty}
            </Text>
          </View>
        )}
        {onQuantityChange && Number(quantity || 0) > 0 ? (
          <View style={styles.quantitySelector}>
            <TouchableOpacity
              style={styles.qtyBtn}
              activeOpacity={0.7}
              onPress={() => onQuantityChange(Number(quantity || 0) > 99 ? 0 : Math.max(0, Number(quantity || 0) - 1))}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Text size={18} color={theme.colors.DeepGreen}>-</Text>
            </TouchableOpacity>
            <Text size={14} variant="bold" color={theme.colors.textPrimary}>{Number(quantity || 0)}</Text>
            <TouchableOpacity
              style={styles.qtyBtn}
              activeOpacity={0.7}
              onPress={() => onQuantityChange(Math.min(99, Number(quantity || 0) + 1))}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Text size={18} color={theme.colors.DeepGreen}>+</Text>
            </TouchableOpacity>
          </View>
        ) : (
          (showButton || (onQuantityChange && (quantity || 0) === 0)) && (
            <TouchableOpacity
              style={[styles.bookBtn, isAdded && styles.addedBadge]}
              onPress={onQuantityChange ? () => onQuantityChange(1) : onBookPress}
              disabled={isAdded && !onQuantityChange}
            >
              {isAdded && !onQuantityChange ? (
                <View style={styles.addedRow}>
                  <View style={styles.addedCircle}>
                    <CheckIcon size={8} color={theme.colors.white} />
                  </View>
                  <Text size={13} color={theme.colors.successDeep} style={styles.addedText}>
                    {t('common.added', 'Added')}
                  </Text>
                </View>
              ) : (
                <>
                  <CartIcon size={14} color={theme.colors.successDeep} />
                  <Text size={13} color={theme.colors.successDeep} style={styles.bookText}>
                    {buttonTitle || t('main.home.services.book', 'Book')}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          )
        )}
        {onEdit && onDelete && (
          <View style={{ flexDirection: 'row', gap: 12, marginTop: 12 }}>
            <TouchableOpacity onPress={onEdit} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <EditIcon size={18} color={theme.colors.gray500} />
            </TouchableOpacity>
            <TouchableOpacity onPress={onDelete} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <DeleteIcon size={18} color={theme.colors.error} />
            </TouchableOpacity>
          </View>
        )}
      </View>
    </ContainerComponent>
  );
};


export default ServiceCard;

