import React, { useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image } from 'react-native';
import { COLORS, SIZES, SHADOWS } from '../theme';
import { HeartOff, ChevronRight } from 'lucide-react-native';
import { useFavoritesStore } from '../store/useFavoritesStore';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { getImageUrl } from '../api/strapi';
import { useAuthStore } from '../store/useAuthStore';

export default function FavoritesScreen() {
  const { favorites, loadFavorites } = useFavoritesStore();
  const { user } = useAuthStore();
  const navigation = useNavigation<NativeStackNavigationProp<any>>();

  useEffect(() => {
    if (user) {
      loadFavorites();
    }
  }, [user]);

  if (favorites.length === 0) {
    return (
      <View style={[styles.container, styles.center]}>
        <HeartOff color={COLORS.textLight} size={60} style={{ marginBottom: 20 }} />
        <Text style={styles.emptyTitle}>Sin Favoritos</Text>
        <Text style={styles.emptySubtitle}>Aún no has marcado ningún producto como favorito. Explora el catálogo.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>Mis Favoritos</Text>
      <FlatList
        data={favorites}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ padding: SIZES.padding }}
        renderItem={({ item }) => {
          const product = item;
          if (!product) return null;
          
          return (
            <TouchableOpacity 
              style={styles.card}
              onPress={() => navigation.navigate('ProductDetail', { product: product })}
            >
              <View style={styles.imageContainer}>
                <Image source={{ uri: getImageUrl(product.images) }} style={styles.image} />
              </View>
              <View style={styles.infoContainer}>
                <Text style={styles.name} numberOfLines={2}>{product.name}</Text>
                <Text style={styles.price}>${product.price}</Text>
              </View>
              <ChevronRight color={COLORS.textLight} size={20} />
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: { justifyContent: 'center', alignItems: 'center', padding: 40 },
  headerTitle: { fontSize: 24, fontWeight: '800', color: COLORS.text, paddingHorizontal: SIZES.padding, paddingTop: 60, paddingBottom: 10 },
  emptyTitle: { fontSize: 22, fontWeight: 'bold', color: COLORS.text, marginBottom: 10 },
  emptySubtitle: { fontSize: 15, color: COLORS.textLight, textAlign: 'center' },
  card: { flexDirection: 'row', backgroundColor: COLORS.surface, padding: 15, borderRadius: SIZES.radius, marginBottom: 15, alignItems: 'center', ...SHADOWS.card },
  imageContainer: { width: 60, height: 60, borderRadius: 10, backgroundColor: COLORS.border, overflow: 'hidden' },
  image: { width: '100%', height: '100%' },
  infoContainer: { flex: 1, marginLeft: 15 },
  name: { fontSize: 16, fontWeight: '600', color: COLORS.text, marginBottom: 5 },
  price: { fontSize: 16, fontWeight: '800', color: COLORS.primary }
});
