import { factories } from '@strapi/strapi';

// Definir tipos para el request
interface OrderItem {
    productId: number;
    quantity: number;
    price: number;
}

interface OrderRequestBody {
    data?: {
    items?: OrderItem[];
    totalAmount?: number;
    status?: string;
    orderStatus?: string;
    orderNumber?: string;
    shippingAddress?: any;
    paymentMethod?: string;
    notes?: string;
    };
    items?: OrderItem[];
    totalAmount?: number;
    status?: string;
    shippingAddress?: any;
    paymentMethod?: string;
    notes?: string;
}

interface ProductEntity {
    id: number;
    stock: number;
    name: string;
    price: number;
    [key: string]: any;
}

export default factories.createCoreController('api::order.order', ({ strapi }) => ({
    async create(ctx) {
    try {
      // Castear el body al tipo correcto
        const body = ctx.request.body as OrderRequestBody;
        
      // Extraer items de forma segura
        const items = body?.data?.items || body?.items;
        
        if (!items || !Array.isArray(items) || items.length === 0) {
        return ctx.badRequest('Items es requerido y debe ser un array no vacío');
        }
        
      // Validar stock para cada producto
        for (const item of items) {
        if (!item.productId || !item.quantity || item.quantity <= 0) {
            return ctx.badRequest('Cada item debe tener productId y quantity válidos');
        }
        
        // Buscar el producto
        const product = await strapi.db.query('api::product.product').findOne({
            where: { id: item.productId },
            select: ['id', 'stock', 'name', 'price']
        }) as ProductEntity | null;
        
        if (!product) {
            return ctx.badRequest(`Producto con ID ${item.productId} no encontrado`);
        }
        
        const currentStock = Number(product.stock) || 0;
        const requestedQuantity = Number(item.quantity);
        
        if (currentStock < requestedQuantity) {
            return ctx.badRequest(
            `Stock insuficiente para ${product.name}. Disponible: ${currentStock}, Solicitado: ${requestedQuantity}`
            );
        }
        }
        
      // Pre-llenar campos requeridos por el schema si no vienen del frontend
      if (body?.data) {
        if (!body.data.orderNumber) {
          body.data.orderNumber = `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        }
        if (body.data.status && !body.data.orderStatus) {
          body.data.orderStatus = body.data.status;
        }
      }

      // Crear la orden usando el método parent
        const result = await super.create(ctx);
        
      // Si la orden se creó exitosamente, reducir el stock
        for (const item of items) {
        const product = await strapi.db.query('api::product.product').findOne({
            where: { id: item.productId },
            select: ['id', 'stock']
        }) as ProductEntity | null;
        
        if (product) {
            const currentStock = Number(product.stock) || 0;
            const quantity = Number(item.quantity);
            
            await strapi.db.query('api::product.product').update({
            where: { id: item.productId },
            data: {
                stock: currentStock - quantity
            }
            });
        }
        }
        
        return result;
        
    } catch (error) {
        strapi.log.error('Error creating order:', error);
        return ctx.internalServerError('Error al crear la orden');
    }
    }
}));