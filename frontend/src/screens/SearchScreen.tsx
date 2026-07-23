import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, FlatList, Image, ActivityIndicator, useWindowDimensions } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ArrowLeft, Search, Filter, X, ChevronRight } from 'lucide-react-native';
import api, { getImageUrl } from '../api/strapi';
import { COLORS, SIZES, SHADOWS } from '../theme';

export default function SearchScreen() {
  const { width } = useWindowDimensions();
  const numColumns = width >= 1200 ? 5 : width >= 992 ? 4 : width >= 768 ? 3 : 2;
  const gap = 15;
  const cardWidth = (width - SIZES.padding * 2 - (gap * (numColumns - 1))) / numColumns;

  const navigation = useNavigation<NativeStackNavigationProp<any>>();
  const route = useRoute<any>();
  
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  
  // Filters and pagination
  const [categories, setCategories] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>(route.params?.categoryId || '');
  const [selectedBrand, setSelectedBrand] = useState<string>(route.params?.brandId || '');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortOption, setSortOption] = useState('createdAt:desc');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    fetchFilters();
    searchProducts(true);
  }, []); // Run once on mount

  useEffect(() => {
    // Debounce search when query changes
    const timeoutId = setTimeout(() => {
      searchProducts(true);
    }, 500);
    return () => clearTimeout(timeoutId);
  }, [query, selectedCategory, selectedBrand, sortOption]); // Note: excluding minPrice/maxPrice here so they don't search on every keypress

  const fetchFilters = async () => {
    try {
      const [catsRes, brandsRes] = await Promise.all([
        api.get('/categories'),
        api.get('/brands')
      ]);
      const flattenData = (data: any[]) => data.map(item => item.attributes ? { id: item.id, ...item.attributes } : item);
      
      setCategories(flattenData(catsRes.data.data));
      setBrands(flattenData(brandsRes.data.data));
    } catch (err) {
      console.error('Error fetching filters:', err);
    }
  };

  const searchProducts = async (reset = false) => {
    try {
      const currentPage = reset ? 1 : page;
      if (reset) {
        setLoading(true);
      }
      
      let endpoint = `/products/search?page=${currentPage}&pageSize=10`;
      if (query) endpoint += `&q=${encodeURIComponent(query)}`;
      if (selectedCategory) endpoint += `&category=${selectedCategory}`;
      if (selectedBrand) endpoint += `&brand=${selectedBrand}`;
      if (minPrice) endpoint += `&minPrice=${minPrice}`;
      if (maxPrice) endpoint += `&maxPrice=${maxPrice}`;
      if (sortOption) endpoint += `&sort=${sortOption}`;

      const res = await api.get(endpoint);
      const flattenData = (data: any[]) => data.map(item => item.attributes ? { id: item.id, ...item.attributes } : item);
      const newItems = flattenData(res.data.data);
      
      if (reset) {
        setResults(newItems);
      } else {
        setResults(prev => [...prev, ...newItems]);
      }
      
      setHasMore(newItems.length === 10); // Assuming pageSize is 10
      setPage(currentPage + 1);
    } catch (err) {
      console.error('Error searching products:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyPriceFilter = () => {
    searchProducts(true);
  };

  const clearFilters = () => {
    setSelectedCategory('');
    setSelectedBrand('');
    setMinPrice('');
    setMaxPrice('');
    setSortOption('createdAt:desc');
    searchProducts(true);
  };

  const renderFiltersPanel = () => {
    if (!showFilters) return null;
    return (
      <View style={styles.filtersPanel}>
        <View style={styles.filterSection}>
          <Text style={styles.filterTitle}>Categoría</Text>
          <View style={styles.badgeContainer}>
            <TouchableOpacity 
              style={[styles.badge, !selectedCategory && styles.badgeActive]}
              onPress={() => setSelectedCategory('')}
            >
              <Text style={[styles.badgeText, !selectedCategory && styles.badgeTextActive]}>Todas</Text>
            </TouchableOpacity>
            {categories.map(cat => (
              <TouchableOpacity 
                key={cat.id || cat.documentId}
                style={[styles.badge, selectedCategory === cat.id?.toString() && styles.badgeActive]}
                onPress={() => setSelectedCategory(cat.id?.toString())}
              >
                <Text style={[styles.badgeText, selectedCategory === cat.id?.toString() && styles.badgeTextActive]}>{cat.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.filterSection}>
          <Text style={styles.filterTitle}>Marca</Text>
          <View style={styles.badgeContainer}>
            <TouchableOpacity 
              style={[styles.badge, !selectedBrand && styles.badgeActive]}
              onPress={() => setSelectedBrand('')}
            >
              <Text style={[styles.badgeText, !selectedBrand && styles.badgeTextActive]}>Todas</Text>
            </TouchableOpacity>
            {brands.map(brand => (
              <TouchableOpacity 
                key={brand.id || brand.documentId}
                style={[styles.badge, selectedBrand === brand.id?.toString() && styles.badgeActive]}
                onPress={() => setSelectedBrand(brand.id?.toString())}
              >
                <Text style={[styles.badgeText, selectedBrand === brand.id?.toString() && styles.badgeTextActive]}>{brand.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.filterSection}>
          <Text style={styles.filterTitle}>Precio</Text>
          <View style={styles.priceContainer}>
            <TextInput 
              style={styles.priceInput} 
              placeholder="Min" 
              keyboardType="numeric"
              value={minPrice}
              onChangeText={setMinPrice}
              onSubmitEditing={handleApplyPriceFilter}
            />
            <Text style={{ marginHorizontal: 10 }}>-</Text>
            <TextInput 
              style={styles.priceInput} 
              placeholder="Max" 
              keyboardType="numeric"
              value={maxPrice}
              onChangeText={setMaxPrice}
              onSubmitEditing={handleApplyPriceFilter}
            />
            <TouchableOpacity style={styles.applyBtn} onPress={handleApplyPriceFilter}>
              <Text style={styles.applyBtnText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.filterSection}>
          <Text style={styles.filterTitle}>Ordenar por</Text>
          <View style={styles.badgeContainer}>
            <TouchableOpacity 
              style={[styles.badge, sortOption === 'createdAt:desc' && styles.badgeActive]}
              onPress={() => setSortOption('createdAt:desc')}
            >
              <Text style={[styles.badgeText, sortOption === 'createdAt:desc' && styles.badgeTextActive]}>Nuevos</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.badge, sortOption === 'price:asc' && styles.badgeActive]}
              onPress={() => setSortOption('price:asc')}
            >
              <Text style={[styles.badgeText, sortOption === 'price:asc' && styles.badgeTextActive]}>Precio: Menor a Mayor</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.badge, sortOption === 'price:desc' && styles.badgeActive]}
              onPress={() => setSortOption('price:desc')}
            >
              <Text style={[styles.badgeText, sortOption === 'price:desc' && styles.badgeTextActive]}>Precio: Mayor a Menor</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity style={styles.clearFiltersBtn} onPress={clearFilters}>
          <Text style={styles.clearFiltersText}>Limpiar Filtros</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <ArrowLeft color={COLORS.text} size={24} />
        </TouchableOpacity>
        <View style={styles.searchBar}>
          <Search color={COLORS.textLight} size={20} />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar productos..."
            value={query}
            onChangeText={setQuery}
            autoFocus
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <X color={COLORS.textLight} size={20} />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity style={styles.filterBtn} onPress={() => setShowFilters(!showFilters)}>
          <Filter color={showFilters ? COLORS.primary : COLORS.text} size={24} />
        </TouchableOpacity>
      </View>

      {renderFiltersPanel()}

      {loading && results.length === 0 ? (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          key={numColumns}
          data={results}
          keyExtractor={(item, index) => item.documentId || item.id?.toString() || index.toString()}
          numColumns={numColumns}
          contentContainerStyle={styles.listContainer}
          columnWrapperStyle={{ gap: 15, marginBottom: 15 }}
          onEndReached={() => {
            if (hasMore && !loading) {
              searchProducts(false);
            }
          }}
          onEndReachedThreshold={0.5}
          ListFooterComponent={loading && results.length > 0 ? <ActivityIndicator size="small" color={COLORS.primary} style={{ marginVertical: 20 }} /> : null}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No se encontraron resultados</Text>
            </View>
          }
          renderItem={({ item }) => {
            // Check for original price if there's a discount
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
                <View style={styles.productPriceContainer}>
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
  header: { flexDirection: 'row', alignItems: 'center', padding: SIZES.padding, paddingTop: 60, backgroundColor: COLORS.surface, borderBottomWidth: 1, borderColor: COLORS.border },
  backBtn: { marginRight: 15 },
  searchBar: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.background, borderRadius: 10, paddingHorizontal: 15, height: 45 },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 16, outlineWidth: 0 } as any,
  filterBtn: { marginLeft: 15, padding: 5 },
  filtersPanel: { backgroundColor: COLORS.surface, padding: SIZES.padding, borderBottomWidth: 1, borderColor: COLORS.border },
  filterSection: { marginBottom: 15 },
  filterTitle: { fontSize: 14, fontWeight: 'bold', color: COLORS.text, marginBottom: 10 },
  badgeContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  badge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border },
  badgeActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  badgeText: { fontSize: 13, color: COLORS.textLight },
  badgeTextActive: { color: COLORS.surface, fontWeight: 'bold' },
  priceContainer: { flexDirection: 'row', alignItems: 'center' },
  priceInput: { flex: 1, backgroundColor: COLORS.background, borderRadius: 8, padding: 10, borderWidth: 1, borderColor: COLORS.border },
  applyBtn: { marginLeft: 10, backgroundColor: COLORS.primary, paddingHorizontal: 15, paddingVertical: 10, borderRadius: 8 },
  applyBtnText: { color: COLORS.surface, fontWeight: 'bold' },
  clearFiltersBtn: { marginTop: 10, alignItems: 'center', padding: 10 },
  clearFiltersText: { color: COLORS.danger, fontWeight: 'bold' },
  loader: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  listContainer: { padding: SIZES.padding, paddingBottom: 50 },
  emptyContainer: { alignItems: 'center', marginTop: 50 },
  emptyText: { color: COLORS.textLight, fontSize: 16 },
  card: { backgroundColor: COLORS.surface, borderRadius: 12, ...SHADOWS.card, overflow: 'hidden' },
  imagePlaceholder: { width: '100%', height: 140, backgroundColor: '#ffffff', padding: 15, position: 'relative' },
  image: { width: '100%', height: '100%' },
  cardInfo: { padding: 10 },
  productName: { fontSize: 13, fontWeight: '600', color: COLORS.text, marginBottom: 6, height: 36, lineHeight: 18 },
  productPriceContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  productPrice: { fontSize: 16, fontWeight: '800', color: COLORS.primary },
  addBtn: { backgroundColor: COLORS.primary, width: 24, height: 24, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 2 },
  discountBadgeList: { position: 'absolute', top: 10, left: 10, backgroundColor: COLORS.danger, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  discountBadgeTextList: { color: 'white', fontSize: 10, fontWeight: 'bold' },
  originalPriceList: { fontSize: 12, color: COLORS.textLight, textDecorationLine: 'line-through', marginTop: -2 }
});
