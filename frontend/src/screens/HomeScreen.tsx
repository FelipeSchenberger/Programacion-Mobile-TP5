import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Image, ActivityIndicator, useWindowDimensions, ScrollView } from 'react-native';
import api, { getImageUrl } from '../api/strapi';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Search, ChevronRight } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SIZES, SHADOWS } from '../theme';

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const numColumns = width >= 1200 ? 5 : width >= 992 ? 4 : width >= 768 ? 3 : 2;
  const gap = 15;
  const cardWidth = (width - SIZES.padding * 2 - (gap * (numColumns - 1))) / numColumns;

  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation<NativeStackNavigationProp<any>>();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes, brandRes] = await Promise.all([
        api.get('/products?populate=*'),
        api.get('/categories?populate=*'),
        api.get('/brands?populate=*')
      ]);
      
      const flattenData = (data: any[]) => data.map(item => item.attributes ? { id: item.id, ...item.attributes } : item);

      setProducts(flattenData(prodRes.data.data));
      setCategories(flattenData(catRes.data.data));
      setBrands(flattenData(brandRes.data.data));
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.headerTop}>
        <View>
          <Text style={styles.greeting}>Hola,</Text>
          <Text style={styles.title}>¿Qué estás buscando?</Text>
        </View>
        <Image 
          source={{ uri: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100' }} 
          style={styles.avatar} 
        />
      </View>
      
      <TouchableOpacity 
        style={styles.searchContainer}
        activeOpacity={0.8}
        onPress={() => navigation.navigate('Search')}
      >
        <Search color={COLORS.textLight} size={20} style={styles.searchIcon} />
        <Text style={{ color: COLORS.textLight, fontSize: 16 }}>Buscar laptops, teléfonos...</Text>
      </TouchableOpacity>

      <LinearGradient
        colors={[COLORS.primary, COLORS.accent]}
        start={{x: 0, y: 0}}
        end={{x: 1, y: 1}}
        style={styles.banner}
      >
        <Text style={styles.bannerTitle}>Oferta Especial</Text>
        <Text style={styles.bannerSubtitle}>Hasta 20% OFF en Apple</Text>
      </LinearGradient>
      
      {categories.length > 0 && (
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Categorías</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScroll}>
            {categories.map(cat => (
              <TouchableOpacity 
                key={cat.id || cat.documentId} 
                style={styles.catCard}
                onPress={() => navigation.navigate('Search', { categoryId: (cat.id || cat.documentId)?.toString() })}
              >
                <Image source={{ uri: getImageUrl(cat.image) }} style={styles.catImage} />
                <Text style={styles.catName}>{cat.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {brands.length > 0 && (
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Marcas</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScroll}>
            {brands.map(brand => (
              <TouchableOpacity 
                key={brand.id || brand.documentId} 
                style={styles.brandCard}
                onPress={() => navigation.navigate('Search', { brandId: (brand.id || brand.documentId)?.toString() })}
              >
                <Image source={{ uri: getImageUrl(brand.logo) }} style={styles.brandImage} resizeMode="contain" />
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      <Text style={styles.sectionTitle}>Nuevos Productos</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {loading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          key={numColumns} // Force re-render when columns change
          data={products}
          keyExtractor={(item) => item.documentId || item.id?.toString()}
          numColumns={numColumns}
          contentContainerStyle={styles.listContainer}
          columnWrapperStyle={{ gap: 15, marginBottom: 15 }}
          ListHeaderComponent={renderHeader}
          renderItem={({ item }) => {
            const hasDiscount = item.discountPercentage > 0;
            const finalPrice = hasDiscount 
              ? item.price * (1 - item.discountPercentage / 100)
              : item.price;

            return (
            <TouchableOpacity 
              style={[styles.card, { width: cardWidth }]}
              activeOpacity={0.7}
              onPress={() => navigation.navigate('ProductDetail', { product: item })}
            >
              <View style={styles.imagePlaceholder}>
                <Image 
                  source={{ uri: getImageUrl(item.images) }} 
                  style={styles.image}
                  resizeMode="contain" 
                />
                {hasDiscount && (
                  <View style={styles.discountBadgeList}>
                    <Text style={styles.discountBadgeTextList}>-{item.discountPercentage}%</Text>
                  </View>
                )}
              </View>
              <View style={styles.cardInfo}>
                <Text style={styles.productName} numberOfLines={2}>{item.name}</Text>
                <View style={styles.priceContainer}>
                  <View>
                    <Text style={styles.productPrice}>${finalPrice.toFixed(2)}</Text>
                    {hasDiscount && (
                      <Text style={styles.originalPriceList}>${Number(item.price).toFixed(2)}</Text>
                    )}
                  </View>
                  <View style={styles.addBtn}>
                    <ChevronRight color={COLORS.surface} size={14} />
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          )}}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  listContainer: { padding: SIZES.padding, paddingBottom: 100 },
  header: { marginBottom: 15 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  greeting: { fontSize: 20, color: COLORS.textLight, marginTop: 10 },
  title: { fontSize: 32, fontWeight: '800', color: COLORS.text, letterSpacing: -0.5, marginBottom: 5 },
  avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: COLORS.border },
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface, borderRadius: 12, paddingHorizontal: 15, height: 50, ...SHADOWS.card, marginBottom: 20 },
  searchIcon: { marginRight: 10 },
  banner: { padding: 20, borderRadius: 12, marginBottom: 25, ...SHADOWS.card },
  bannerTitle: { color: 'rgba(255,255,255,0.8)', fontSize: 14, fontWeight: '600', marginBottom: 5 },
  bannerSubtitle: { color: COLORS.surface, fontSize: 20, fontWeight: 'bold' },
  sectionContainer: { marginBottom: 25 },
  sectionTitle: { fontSize: 22, fontWeight: '700', color: COLORS.text, marginBottom: 15 },
  hScroll: { gap: 15, paddingRight: SIZES.padding },
  catCard: { alignItems: 'center', width: 70 },
  catImage: { width: 60, height: 60, borderRadius: 30, backgroundColor: COLORS.surface, marginBottom: 8, ...SHADOWS.card },
  catName: { fontSize: 12, color: COLORS.text, textAlign: 'center', fontWeight: '500' },
  brandCard: { width: 100, height: 60, backgroundColor: COLORS.surface, borderRadius: 12, justifyContent: 'center', alignItems: 'center', padding: 10, ...SHADOWS.card },
  brandImage: { width: '100%', height: '100%' },
  card: { backgroundColor: COLORS.surface, borderRadius: 12, ...SHADOWS.card, overflow: 'hidden' },
  imagePlaceholder: { width: '100%', height: 140, backgroundColor: '#ffffff', padding: 15, position: 'relative' },
  image: { width: '100%', height: '100%' },
  cardInfo: { padding: 10 },
  productName: { fontSize: 13, fontWeight: '600', color: COLORS.text, marginBottom: 6, height: 36, lineHeight: 18 },
  priceContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  productPrice: { fontSize: 16, fontWeight: '800', color: COLORS.primary },
  addBtn: { backgroundColor: COLORS.primary, width: 24, height: 24, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 2 },
  discountBadgeList: { position: 'absolute', top: 10, left: 10, backgroundColor: COLORS.danger, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  discountBadgeTextList: { color: 'white', fontSize: 10, fontWeight: 'bold' },
  originalPriceList: { fontSize: 12, color: COLORS.textLight, textDecorationLine: 'line-through', marginTop: -2 }
});
