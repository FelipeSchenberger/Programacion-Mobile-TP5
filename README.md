# TP5 - App de Tienda Tech 📱🚀

Este proyecto es una aplicación móvil completa de e-commerce desarrollada con **React Native (Expo)** en el frontend y **Strapi v4** en el backend.

## 🛠 Tecnologías Utilizadas

- **Frontend:** React Native, Expo, TypeScript, Zustand (Manejo de estado), Axios, React Navigation.
- **Backend:** Strapi v4, SQLite.

---

## 🚀 Cómo levantar el proyecto

Para ver la aplicación funcionando, debes ejecutar tanto el backend como el frontend en paralelo.

### 1. Levantar el Backend (Strapi)

1. Abre una terminal y navega a la carpeta del backend:
   ```bash
   cd backend
   ```
2. Instala las dependencias:
   ```bash
   npm install
   ```
3. Inicia el servidor en modo desarrollo:
   ```bash
   npm run develop
   ```
4. Ingresa a `http://localhost:1337/admin` en tu navegador.
5. Crea tu cuenta de Administrador.

### 2. Configurar Permisos en Strapi (¡Paso Crítico!) ⚠️

Por defecto, Strapi bloquea el acceso a las APIs nuevas. Para que la app móvil funcione:
1. En el panel de Strapi, ve a **Settings** -> **Roles** (Bajo *Users & Permissions Plugin*).
2. Entra al rol **Public** y marca las casillas `find` y `findOne` para:
   - `Brand` (Marca)
   - `Category` (Categoría)
   - `Product` (Producto) (también marcar `search` si está disponible).
3. Entra al rol **Authenticated** y, además de lo anterior, habilita:
   - `Order`: `create`, `find`
   - `Favorite`: `create`, `destroy`, `find`
4. ¡Asegúrate de presionar el botón **Save** (Guardar) arriba a la derecha!

### 3. Levantar el Frontend (Expo)

1. Abre **otra** terminal y navega a la carpeta del frontend:
   ```bash
   cd frontend
   ```
2. Instala las dependencias:
   ```bash
   npm install
   ```
3. Inicia el empaquetador de Expo:
   ```bash
   npm start
   ```
4. Presiona la tecla `a` para abrir en el emulador de Android, `w` para abrir en la Web, o escanea el código QR con la app **Expo Go** desde tu celular físico. 
*(Nota: Si usas un celular físico, deberás cambiar la IP en `frontend/src/api/strapi.ts` por tu IP local en lugar de `127.0.0.1`).*

---

## 🧪 Cómo probar la aplicación

Para experimentar todas las características de la app, te recomiendo cargar algunos datos de prueba en Strapi:

1. **Crea Marcas y Categorías:** Ve a `Content Manager` en Strapi y añade un par de Brands (ej. Apple, Samsung) y Categories (ej. Smartphones, Laptops) agregando imágenes/logos.
2. **Crea Productos:** Añade productos, vincúlalos a las marcas y categorías. Agrégales **precio, stock** (ej. 10), un **porcentaje de descuento** (ej. 15), e imágenes. 
3. **App Mobile:** 
   - Abre la app, navega por las categorías.
   - Usa el buscador superior para filtrar y ordenar productos.
   - Regístrate o Inicia Sesión en la pestaña de Perfil.
   - Agrega productos a **Favoritos** (revisa cómo persisten tras hacer login).
   - Añade productos al **Carrito** y dale a "Confirmar Compra".
4. **Comprobación Mágica:** Vuelve a Strapi tras confirmar tu compra y revisa el producto que compraste. ¡Verás que el sistema descontó automáticamente el **stock** y creó una entrada en la tabla **Orders**!

---

¡Disfruta navegando por la app! ✨
