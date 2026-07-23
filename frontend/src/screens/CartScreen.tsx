import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Image, ActivityIndicator } from 'react-native';
import { useCartStore } from '../store/useCartStore';
import { Trash2, Plus, Minus, CheckCircle } from 'lucide-react-native';
import { COLORS, SIZES, SHADOWS } from '../theme';
import api, { getImageUrl } from '../api/strapi';
import { useAuthStore } from '../store/useAuthStore';

export default function CartScreen() {
  const { items, removeItem, updateQuantity, getTotalPrice, clearCart } = useCartStore();
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleCheckout = async () => {
    if (items.length === 0) return;
    
    setLoading(true);
    try {
      const orderItems = items.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        price: item.price
      }));

      // Post real order to Strapi backend
      await api.post('/orders', {
        data: {
          items: orderItems,
          totalAmount: getTotalPrice(),
          status: 'pending',
          users_permissions_user: user?.id || null
        }
      });
      
      clearCart();
      setSuccess(true);
    } catch (error) {
      console.error('Checkout error:', error);
      alert('Hubo un error al procesar tu orden. Revisa el stock disponible.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <View style={[styles.container, styles.center]}>
        <CheckCircle color={COLORS.success} size={80} style={{ marginBottom: 20 }} />
        <Text style={styles.successTitle}>¡Compra Exitosa!</Text>
        <Text style={styles.successSubtitle}>Tu orden ha sido procesada correctamente y el stock ha sido actualizado.</Text>
        <TouchableOpacity style={styles.checkoutBtn} onPress={() => setSuccess(false)}>
          <Text style={styles.checkoutBtnText}>Seguir Comprando</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (items.length === 0) {
    return (
      <View style={[styles.container, styles.center]}>
        <Image source={{ uri: 'https://cdn-icons-png.flaticon.com/512/2762/2762885.png' }} style={styles.emptyImg} />
        <Text style={styles.emptyTitle}>Tu carrito está vacío</Text>
        <Text style={styles.emptySubtitle}>Agrega productos desde el catálogo para comenzar a comprar.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>Mi Carrito</Text>
      
      <FlatList
        data={items}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: SIZES.padding }}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.cartItem}>
            <View style={styles.itemImageContainer}>
              <Image source={{ uri: item.imageUrl || getImageUrl(null) }} style={styles.itemImage} />
            </View>
            <View style={styles.itemDetails}>
              <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
              <Text style={styles.itemPrice}>${item.price}</Text>
              
              <View style={styles.quantityRow}>
                <TouchableOpacity 
                  style={styles.qtyBtn} 
                  onPress={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                >
                  <Minus color={COLORS.text} size={14} />
                </TouchableOpacity>
                <Text style={styles.qtyText}>{item.quantity}</Text>
                <TouchableOpacity 
                  style={styles.qtyBtn} 
                  onPress={() => updateQuantity(item.id, item.quantity + 1)}
                >
                  <Plus color={COLORS.text} size={14} />
                </TouchableOpacity>
              </View>
            </View>
            
            <TouchableOpacity style={styles.removeBtn} onPress={() => removeItem(item.id)}>
              <Trash2 color={COLORS.danger} size={20} />
            </TouchableOpacity>
          </View>
        )}
      />
      
      <View style={styles.footer}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Subtotal</Text>
          <Text style={styles.summaryValue}>${getTotalPrice().toFixed(2)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Envío</Text>
          <Text style={styles.summaryValue}>Gratis</Text>
        </View>
        <View style={[styles.summaryRow, styles.totalRow]}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>${getTotalPrice().toFixed(2)}</Text>
        </View>
        
        <TouchableOpacity 
          style={styles.checkoutBtn} 
          onPress={handleCheckout}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.surface} />
          ) : (
            <Text style={styles.checkoutBtnText}>Confirmar Compra</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: { justifyContent: 'center', alignItems: 'center', padding: SIZES.padding },
  headerTitle: { fontSize: 24, fontWeight: '800', color: COLORS.text, paddingHorizontal: SIZES.padding, paddingTop: 60, paddingBottom: 10 },
  emptyImg: { width: 120, height: 120, opacity: 0.3, marginBottom: 20 },
  emptyTitle: { fontSize: 20, fontWeight: 'bold', color: COLORS.text, marginBottom: 10 },
  emptySubtitle: { fontSize: 15, color: COLORS.textLight, textAlign: 'center', paddingHorizontal: 40 },
  successTitle: { fontSize: 28, fontWeight: 'bold', color: COLORS.text, marginBottom: 10 },
  successSubtitle: { fontSize: 16, color: COLORS.textLight, textAlign: 'center', marginBottom: 40, paddingHorizontal: 20 },
  cartItem: { flexDirection: 'row', backgroundColor: COLORS.surface, padding: 15, borderRadius: SIZES.radius, marginBottom: 15, alignItems: 'center', ...SHADOWS.card },
  itemImageContainer: { width: 70, height: 70, borderRadius: 10, backgroundColor: COLORS.border, overflow: 'hidden' },
  itemImage: { width: '100%', height: '100%' },
  itemDetails: { flex: 1, marginLeft: 15 },
  itemName: { fontSize: 16, fontWeight: '700', color: COLORS.text, marginBottom: 5 },
  itemPrice: { fontSize: 16, fontWeight: '800', color: COLORS.primary, marginBottom: 10 },
  quantityRow: { flexDirection: 'row', alignItems: 'center' },
  qtyBtn: { width: 26, height: 26, borderRadius: 13, backgroundColor: COLORS.border, justifyContent: 'center', alignItems: 'center' },
  qtyText: { marginHorizontal: 15, fontSize: 16, fontWeight: 'bold' },
  removeBtn: { padding: 10 },
  footer: { backgroundColor: COLORS.surface, padding: SIZES.padding, borderTopLeftRadius: 30, borderTopRightRadius: 30, ...SHADOWS.card },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  summaryLabel: { fontSize: 15, color: COLORS.textLight },
  summaryValue: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  totalRow: { marginTop: 10, paddingTop: 15, borderTopWidth: 1, borderColor: COLORS.border, marginBottom: 20 },
  totalLabel: { fontSize: 18, fontWeight: 'bold', color: COLORS.text },
  totalValue: { fontSize: 22, fontWeight: '800', color: COLORS.primary },
  checkoutBtn: { backgroundColor: COLORS.primary, height: 56, borderRadius: SIZES.radius, justifyContent: 'center', alignItems: 'center' },
  checkoutBtnText: { color: COLORS.surface, fontSize: 18, fontWeight: 'bold' }
});
