import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useAuthStore } from '../store/useAuthStore';
import { useFavoritesStore } from '../store/useFavoritesStore';
import api from '../api/strapi';

export default function AuthScreen() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { user, login, logout } = useAuthStore();

  const handleAuth = async () => {
    if (!identifier || !password || (!isLogin && !username)) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    setLoading(true);
    try {
      let response;
      if (isLogin) {
        response = await api.post('/auth/local', {
          identifier,
          password,
        });
      } else {
        response = await api.post('/auth/local/register', {
          username,
          email: identifier,
          password,
        });
      }
      
      login(response.data.user, response.data.jwt);
      useFavoritesStore.getState().loadFavorites();
      Alert.alert('Éxito', isLogin ? 'Bienvenido de vuelta' : 'Registro exitoso. ¡Bienvenido!');
    } catch (error: any) {
      console.error(error);
      const msg = error.response?.data?.error?.message || 'Error en la autenticación';
      Alert.alert('Error', msg);
    } finally {
      setLoading(false);
    }
  };

  if (user) {
    return (
      <View style={styles.center}>
        <Text style={styles.welcome}>Hola, {user.username}</Text>
        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <Text style={styles.logoutText}>Cerrar Sesión</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{isLogin ? 'Iniciar Sesión' : 'Registro'}</Text>
      
      {!isLogin && (
        <TextInput
          style={styles.input}
          placeholder="Nombre de Usuario"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
        />
      )}

      <TextInput
        style={styles.input}
        placeholder="Email"
        value={identifier}
        onChangeText={setIdentifier}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <TextInput
        style={styles.input}
        placeholder="Contraseña"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      
      <TouchableOpacity 
        style={[styles.button, loading && { opacity: 0.7 }]} 
        onPress={handleAuth}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? 'Procesando...' : (isLogin ? 'Ingresar' : 'Registrarse')}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.toggleBtn} 
        onPress={() => {
          setIsLogin(!isLogin);
          setIdentifier('');
          setPassword('');
          setUsername('');
        }}
      >
        <Text style={styles.toggleText}>
          {isLogin ? '¿No tienes cuenta? Regístrate aquí' : '¿Ya tienes cuenta? Inicia sesión'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center', backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  welcome: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 30, textAlign: 'center' },
  input: { backgroundColor: '#f1f5f9', padding: 15, borderRadius: 10, marginBottom: 15, fontSize: 16 },
  button: { backgroundColor: '#0f172a', padding: 18, borderRadius: 12, alignItems: 'center', marginTop: 10 },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  logoutBtn: { backgroundColor: '#ef4444', padding: 15, borderRadius: 10 },
  logoutText: { color: '#fff', fontWeight: 'bold' },
  toggleBtn: { marginTop: 20, alignItems: 'center', padding: 10 },
  toggleText: { color: '#4338ca', fontWeight: '600', fontSize: 15 }
});
