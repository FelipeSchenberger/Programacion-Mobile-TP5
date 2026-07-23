import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, useWindowDimensions } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useCartStore } from '../store/useCartStore';
import { useFavoritesStore } from '../store/useFavoritesStore';
import { Heart, ArrowLeft, ShoppingBag } from 'lucide-react-native';
import { COLORS, SIZES, SHADOWS } from '../theme';
import { getImageUrl } from '../api/strapi';

export default function ProductDetailScreen() {
  const { width } = useWindowDimensions();
  const isWeb = width >= 768;
  const route = useRoute();
  const navigation = useNavigation();
  const { product }: any = route.params;
  const addItem = useCartStore((state) => state.addItem);
  const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite);
  const isFavorite = useFavoritesStore((state) => state.isFavorite(product.id));

  const handleAddToCart = () => {
    const hasDiscount = product.discountPercentage > 0;
    const finalPrice = hasDiscount 
      ? product.price * (1 - product.discountPercentage / 100)
      : product.price;

    addItem({
      id: Math.random(), 
      productId: product.id,
      name: product.name,
      price: finalPrice,
      quantity: 1,
      imageUrl: product.images ? getImageUrl(product.images) : '',
    });
    // Visual feedback handled by state usually, but let's just go back for now
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.iconButton} onPress={() => navigation.goBack()}>
            <ArrowLeft color={COLORS.text} size={24} />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.iconButton}
            onPress={() => toggleFavorite(product)}
          >
            <Heart color={isFavorite ? COLORS.danger : COLORS.textLight} size={24} fill={isFavorite ? COLORS.danger : 'transparent'} />
          </TouchableOpacity>
        </View>

        <View style={isWeb ? styles.webLayout : undefined}>
          <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} style={[isWeb ? { flex: 1 } : { width }]}>
            {product.images && product.images.length > 0 ? (
              product.images.map((img: any) => (
                <Image 
                  key={img.id || img.url}
                  source={{ uri: getImageUrl(img) }} 
                  style={[styles.image, { width: isWeb ? '100%' : width, height: isWeb ? 500 : width * 1.1 }, isWeb && styles.webImage]} 
                />
              ))
            ) : (
              <Image 
                source={{ uri: getImageUrl(null) }} 
                style={[styles.image, { width: isWeb ? '100%' : width, height: isWeb ? 500 : width * 1.1 }, isWeb && styles.webImage]} 
              />
            )}
          </ScrollView>

          <View style={[styles.detailsContainer, isWeb && styles.webDetailsContainer]}>
            <View style={styles.titleRow}>
              <Text style={styles.title}>{product.name}</Text>
              <View style={{ alignItems: 'flex-end' }}>
                {product.discountPercentage > 0 && (
                  <View style={styles.discountBadge}>
                    <Text style={styles.discountBadgeText}>-{product.discountPercentage}%</Text>
                  </View>
                )}
                <Text style={styles.price}>
                  ${(product.discountPercentage > 0 ? product.price * (1 - product.discountPercentage / 100) : product.price).toFixed(2)}
                </Text>
                {product.discountPercentage > 0 && (
                  <Text style={styles.originalPrice}>${Number(product.price).toFixed(2)}</Text>
                )}
              </View>
            </View>
          
          <View style={styles.badgeRow}>
            <View style={styles.stockBadge}>
              <Text style={styles.stockText}>En Stock: {product.stock}</Text>
            </View>
            <View style={styles.shippingBadge}>
              <Text style={styles.shippingText}>Envío Gratis</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Descripción del Producto</Text>
          <Text style={styles.description}>
            {product.description?.[0]?.children?.[0]?.text || product.description || 'Sin descripción disponible.'}
          </Text>

          {product.specifications && Object.keys(product.specifications).length > 0 && (
            <>
              <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Especificaciones</Text>
              <View style={styles.specsContainer}>
                {Object.entries(product.specifications).map(([key, value]) => (
                  <View key={key} style={styles.specRow}>
                    <Text style={styles.specKey}>{key}</Text>
                    <Text style={styles.specValue}>{String(value)}</Text>
                  </View>
                ))}
              </View>
            </>
          )}
        </View>
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.cartBtn} onPress={handleAddToCart}>
          <ShoppingBag color={COLORS.surface} size={20} style={{ marginRight: 10 }} />
          <Text style={styles.cartBtnText}>Agregar al Carrito</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.surface },
  header: { flexDirection: 'row', justifyContent: 'space-between', padding: SIZES.padding, paddingTop: 60, position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10 },
  iconButton: { backgroundColor: 'rgba(255,255,255,0.9)', width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center', ...SHADOWS.card },
  webLayout: { flexDirection: 'row', padding: 40, paddingTop: 100, gap: 40, maxWidth: 1200, alignSelf: 'center' },
  image: { width: '100%', resizeMode: 'cover' },
  webImage: { flex: 1, borderRadius: 20, resizeMode: 'contain', backgroundColor: COLORS.background },
  detailsContainer: { padding: SIZES.padding, backgroundColor: COLORS.surface, borderTopLeftRadius: 30, borderTopRightRadius: 30, marginTop: -30, ...SHADOWS.card },
  webDetailsContainer: { flex: 1, marginTop: 0, padding: 0, shadowColor: 'transparent', elevation: 0 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 15 },
  title: { flex: 1, fontSize: 24, fontWeight: '800', color: COLORS.text, marginRight: 10, letterSpacing: -0.5 },
  price: { fontSize: 24, fontWeight: '800', color: COLORS.primary },
  originalPrice: { fontSize: 16, color: COLORS.textLight, textDecorationLine: 'line-through', textAlign: 'right' },
  discountBadge: { backgroundColor: COLORS.danger, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, marginBottom: 5 },
  discountBadgeText: { color: COLORS.surface, fontWeight: 'bold', fontSize: 12 },
  badgeRow: { flexDirection: 'row', marginBottom: 25 },
  stockBadge: { backgroundColor: COLORS.background, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, marginRight: 10 },
  stockText: { color: COLORS.textLight, fontWeight: '600', fontSize: 13 },
  shippingBadge: { backgroundColor: 'rgba(16, 185, 129, 0.1)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  shippingText: { color: COLORS.success, fontWeight: '700', fontSize: 13 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text, marginBottom: 10 },
  description: { fontSize: 15, color: COLORS.textLight, lineHeight: 24 },
  specsContainer: { backgroundColor: COLORS.background, borderRadius: 12, padding: 15 },
  specRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  specKey: { fontSize: 14, color: COLORS.textLight, fontWeight: '600' },
  specValue: { fontSize: 14, color: COLORS.text, fontWeight: '500', maxWidth: '60%', textAlign: 'right' },
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: COLORS.surface, padding: SIZES.padding, paddingBottom: 30, borderTopWidth: 1, borderColor: COLORS.border, flexDirection: 'row' },
  cartBtn: { flex: 1, backgroundColor: COLORS.primary, height: 56, borderRadius: SIZES.radius, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', ...SHADOWS.card },
  cartBtnText: { color: COLORS.surface, fontSize: 16, fontWeight: 'bold' }
});
