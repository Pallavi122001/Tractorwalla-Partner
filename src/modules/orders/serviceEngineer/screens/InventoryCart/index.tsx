import React, { useState } from 'react';
import { FlatList, TouchableOpacity } from 'react-native';
import {
  View,
  Text,
  ScreenWrapper,
  SecondaryHeader,
  Button,
  BillSummary,
  ServiceCard,
  FooterComponent,
  EmptyState,
  Loader,
} from '@components';
import { CartIcon } from '@assets/icons';
import { useTheme, useThemedStyles } from '@theme';
import { useTranslation } from 'react-i18next';
import { createStyles } from './styles';
import {
  useEngineerCart,
  useEngineerInventory,
  useEngineerAddToCart,
  useEngineerUpdateCart,
  useEngineerRemoveFromCart,
  useEngineerSubmitPartRequest,
  useHomeActiveBooking,
} from '@hooks';
import { getAbsoluteUrl } from '@utils/urlHelper';
import { useAuthStore } from '@store/useAuthStore';

const InventoryCart = ({ route, navigation }: any) => {
  const { theme } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();

  const routeBookingId = route.params?.bookingId;
  const authActiveBooking = useAuthStore.getState().activeBooking;
  const { data: activeBookingRes } = useHomeActiveBooking();
  const activeBooking = activeBookingRes?.booking || activeBookingRes?.result || (activeBookingRes?.ok && (activeBookingRes?.id || activeBookingRes?._id) ? activeBookingRes : null);
  const effectiveBookingId = routeBookingId || activeBooking?.id || activeBooking?._id || authActiveBooking?.id || authActiveBooking?._id;

  // React Query APIs
  const { data: cartData, isLoading: isCartLoading } = useEngineerCart();
  const { data: inventoryData, isLoading: isInventoryLoading } = useEngineerInventory();

  const [cart, setCart] = useState<Record<string, number>>({});
  const pendingMutationsRef = React.useRef<Record<string, number>>({});

  // Sync API cart data to local state safely without overwriting pending optimistic updates
  React.useEffect(() => {
    if (cartData) {
      const items = cartData.cart?.items || cartData.items || [];
      const map: Record<string, number> = {};
      items.forEach((item: any) => {
        let pId = '';
        if (item.productId) {
          pId = typeof item.productId === 'object' ? (item.productId._id || item.productId.id) : item.productId;
        } else if (item.product) {
          pId = typeof item.product === 'object' ? (item.product._id || item.product.id) : item.product;
        } else if (item.partId) {
          pId = typeof item.partId === 'object' ? (item.partId._id || item.partId.id) : item.partId;
        } else if (item.part) {
          pId = typeof item.part === 'object' ? (item.part._id || item.part.id) : item.part;
        } else if (item._id || item.id) {
          pId = item._id || item.id;
        }

        if (pId) {
          const qty = Number(item.quantity ?? item.qty ?? 1);
          map[pId] = (map[pId] || 0) + (isNaN(qty) ? 1 : qty);
        }
      });

      setCart(prev => {
        const nextCart = { ...prev };
        Object.keys(map).forEach(pId => {
          if (!pendingMutationsRef.current[pId]) {
            nextCart[pId] = map[pId];
          }
        });
        Object.keys(prev).forEach(pId => {
          if (!map[pId] && !pendingMutationsRef.current[pId]) {
            delete nextCart[pId];
          }
        });
        return nextCart;
      });
    }
  }, [cartData]);

  // Mutations
  const addToCartMutation = useEngineerAddToCart();
  const updateCartMutation = useEngineerUpdateCart();
  const removeFromCartMutation = useEngineerRemoveFromCart();
  const submitPartRequestMutation = useEngineerSubmitPartRequest({
    onSuccess: () => {
      navigation.navigate('JobCompletion', { bookingId: effectiveBookingId });
    },
    onError: (err) => {
      console.error('Failed to submit part request:', err);
      // Navigate as a safe fallback for the user
      navigation.navigate('JobCompletion', { bookingId: effectiveBookingId });
    }
  });

  const MAX_QTY = 99;
  const debouncedSyncRef = React.useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const initialQtyRef = React.useRef<Record<string, number>>({});

  const handleQuantityChange = (productId: string, rawNewQty: number) => {
    const currentQty = Number(cart[productId] || 0);
    let newQty = Number(rawNewQty);

    // If current quantity in DB is corrupt (> MAX_QTY) and user clicks minus, reset to 0 to clear DB
    if (currentQty > MAX_QTY && newQty < currentQty) {
      newQty = 0;
    } else if (newQty > MAX_QTY) {
      newQty = MAX_QTY;
    }

    // Optimistic local update
    setCart(prev => {
      const updated = { ...prev };
      if (newQty <= 0) {
        delete updated[productId];
      } else {
        updated[productId] = newQty;
      }
      return updated;
    });

    if (initialQtyRef.current[productId] === undefined) {
      initialQtyRef.current[productId] = currentQty;
    }
    pendingMutationsRef.current[productId] = (pendingMutationsRef.current[productId] || 0) + 1;

    if (debouncedSyncRef.current[productId]) {
      clearTimeout(debouncedSyncRef.current[productId]);
    }

    debouncedSyncRef.current[productId] = setTimeout(async () => {
      const startQty = initialQtyRef.current[productId] ?? currentQty;
      delete initialQtyRef.current[productId];
      delete debouncedSyncRef.current[productId];

      try {
        if (startQty === 0 && newQty > 0) {
          await addToCartMutation.mutateAsync({
            bookingId: effectiveBookingId,
            productId,
            quantity: newQty,
          });
        } else if (newQty > startQty) {
          // Increasing quantity
          try {
            await updateCartMutation.mutateAsync({
              productId,
              quantity: newQty,
              bookingId: effectiveBookingId,
            });
          } catch (updateErr) {
            const delta = newQty - startQty;
            await addToCartMutation.mutateAsync({
              bookingId: effectiveBookingId,
              productId,
              quantity: delta > 0 ? delta : newQty,
            });
          }
        } else if (newQty > 0 && newQty < startQty) {
          // Decreasing quantity - set exact target quantity
          try {
            await updateCartMutation.mutateAsync({
              productId,
              quantity: newQty,
              bookingId: effectiveBookingId,
            });
          } catch (updateErr) {
            try {
              await removeFromCartMutation.mutateAsync({ productId, bookingId: effectiveBookingId });
            } catch {}
            await addToCartMutation.mutateAsync({
              bookingId: effectiveBookingId,
              productId,
              quantity: newQty,
            });
          }
        } else if (newQty <= 0) {
          // Removing item from cart completely
          try {
            await removeFromCartMutation.mutateAsync({ productId, bookingId: effectiveBookingId });
          } catch (removeErr) {
            await updateCartMutation.mutateAsync({
              productId,
              quantity: 0,
              bookingId: effectiveBookingId,
            });
          }
        }
      } catch (error) {
        console.error('Failed to update cart quantity on server:', error);
        setCart(prev => {
          const reverted = { ...prev };
          if (startQty <= 0) {
            delete reverted[productId];
          } else {
            reverted[productId] = startQty;
          }
          return reverted;
        });
      } finally {
        pendingMutationsRef.current[productId] = 0;
      }
    }, 300);
  };

  // Dynamically build cart parts with details
  const selectedParts = React.useMemo(() => {
    if (!cartData) return [];
    const items = cartData.cart?.items || cartData.items || [];
    const products = inventoryData?.products || inventoryData?.result || (Array.isArray(inventoryData) ? inventoryData : []);

    return items.map((item: any) => {
      let pId = '';
      if (item.productId) {
        pId = typeof item.productId === 'object' ? (item.productId._id || item.productId.id) : item.productId;
      } else if (item.product) {
        pId = typeof item.product === 'object' ? (item.product._id || item.product.id) : item.product;
      } else if (item.partId) {
        pId = typeof item.partId === 'object' ? (item.partId._id || item.partId.id) : item.partId;
      } else if (item.part) {
        pId = typeof item.part === 'object' ? (item.part._id || item.part.id) : item.part;
      } else if (item._id || item.id) {
        pId = item._id || item.id;
      }
      const product = products.find((p: any) => (p._id || p.id) === pId) || (typeof item.product === 'object' ? item.product : (typeof item.productId === 'object' ? item.productId : item));

      const finalId = pId || product?._id || product?.id || item._id || item.id;

      if (!product) {
        return {
          id: finalId || Math.random().toString(),
          title: item.title || item.productName || item.name || 'Required Part',
          price: item.price || 0,
          bullets: [],
          tractorModel: '',
          rating: undefined,
        };
      }

      // Combine Brand Name and Model Name beautifully for tractorModel
      const brandName = typeof product.brand === 'object' ? product.brand?.name : product.brand;
      const modelName = typeof product.model === 'object' ? product.model?.name : product.model;
      const tModel = [brandName, modelName].filter(Boolean).join(' ');

      // Safely handle bullets
      const bullets = product.description ? [product.description] : [];

      // Resolve relative backend image URLs
      let img = getAbsoluteUrl(product.productImage || product.image);

      return {
        id: finalId,
        title: product.name || product.title || '',
        bullets,
        tractorModel: tModel,
        price: product.price || 0,
        mrp: (product.mrp || item.mrp) ? String(product.mrp || item.mrp) : undefined,
        strikePrice: (product.mrp || item.mrp) ? String(product.mrp || item.mrp) : undefined,
        image: img,
        rating: undefined, // Hide rating
        brandLogoUrl: typeof product.brand === 'object' ? product.brand?.logoUrl : undefined,
      };
    });
  }, [cartData, inventoryData]);

  const itemTotal = React.useMemo(() => {
    return selectedParts.reduce((acc: number, part: any) => {
      const qty = Number(cart[part.id] || 0);
      return acc + (Number(part.price || 0) * qty);
    }, 0);
  }, [selectedParts, cart]);

  const renderCartItem = ({ item }: { item: any }) => {
    const quantity = cart[item.id] || 0;
    return (
      <ServiceCard
        item={item}
        quantity={quantity}
        onQuantityChange={(newQty) => handleQuantityChange(item.id, newQty)}
        onPress={() => { }}
        containerStyle={styles.cardMargin}
      />
    );
  };

  const handleConfirm = () => {
    submitPartRequestMutation.mutate();
  };

  const isLoading = isCartLoading || isInventoryLoading;

  return (
    <ScreenWrapper>
      <SecondaryHeader
        title={t('main.home.buyParts.cartTitle', 'View Cart')}
        onBack={() => navigation.goBack()}
      />

      {isLoading && selectedParts.length === 0 ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Loader inline visible={true} message={t('main.home.buyParts.loadingCart', 'Loading cart...')} />
        </View>
      ) : (
        <FlatList
          data={selectedParts}
          renderItem={renderCartItem}
          keyExtractor={item => item.id}
          ListHeaderComponent={() => (
            <Text variant="semiBold" size={14} style={styles.sectionTitle}>
              {t('main.home.buyParts.addedParts', 'Added Required Parts')}
            </Text>
          )}
          ListEmptyComponent={
            <EmptyState
              icon={<CartIcon size={64} color={theme.colors.gray300} />}
              title={t('main.home.buyParts.emptyCart', 'Cart is Empty')}
              subtitle={t('main.home.buyParts.emptyCartDesc', 'Add parts to your cart to continue.')}
            />
          }
          ListFooterComponent={() => (
            <View style={styles.footerContent}>
              <TouchableOpacity
                style={styles.addMoreBtn}
                onPress={() => navigation.goBack()}
              >
                <Text color={theme.colors.AzureBlue} variant="medium">
                  {t('main.home.buyParts.goToInventory', '+ Go To Inventory')}
                </Text>
              </TouchableOpacity>

              <BillSummary
                itemTotal={itemTotal}
                totalEstimate={itemTotal}
                itemLabel={t('main.home.buyParts.requiredParts', 'Required Parts')}
              />
            </View>
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          style={{ flex: 1 }}
        />
      )}
      <FooterComponent style={{ paddingHorizontal: 16, paddingBottom: 20 }}>
        <Button
          title={submitPartRequestMutation.isPending ? t('common.confirming', 'Confirming...') : t('main.home.buyParts.confirmContinue', 'Confirm Parts & Continue')}
          onPress={handleConfirm}
          loading={submitPartRequestMutation.isPending}
          style={styles.confirmBtn}
        />
      </FooterComponent>
    </ScreenWrapper>
  );
};

export default InventoryCart;
