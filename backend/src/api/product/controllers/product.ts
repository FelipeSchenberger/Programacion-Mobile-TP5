import { factories } from '@strapi/strapi';

export default factories.createCoreController(
    'api::product.product',
    ({ strapi }) => ({

    // Sobrescribe find SIN mutar ctx.query
    async find(ctx) {
        const query = ctx.query ?? {};

      // Extraer filtros existentes de forma segura
        const baseFilters =
        typeof query.filters === 'object' && query.filters !== null
            ? query.filters
            : {};

      // Query final con soft delete
        const filters = {
        ...baseFilters,
        deletedAt: { $null: true },
        };

      // Obtener datos
        const data = await strapi.entityService.findMany(
        'api::product.product',
        {
            ...query,
            filters,
        }
        );

      // Obtener total para paginación
        const total = await strapi.entityService.count(
        'api::product.product',
        { filters }
        );

        return {
        data,
        meta: {
            pagination: {
            total,
            },
        },
        };
    },

    // Endpoint personalizado de búsqueda
    async search(ctx) {
        const {
        q,
        category,
        brand,
        minPrice,
        maxPrice,
        sort = 'createdAt:desc',
        page = '1',
        pageSize = '10',
        } = ctx.query;

        const pageNum = Number(page);
        const pageSizeNum = Number(pageSize);

        const filters: any = {
        deletedAt: { $null: true },
        active: true,
        };

        if (q) {
        filters.$or = [
            { name: { $containsi: q } },
            { description: { $containsi: q } },
        ];
        }

        if (category) filters.category = { id: Number(category) };
        if (brand) filters.brand = { id: Number(brand) };
        if (minPrice) filters.price = { $gte: Number(minPrice) };
        if (maxPrice) {
        filters.price = filters.price || {};
        filters.price.$lte = Number(maxPrice);
        }

        const data = await strapi.entityService.findMany(
        'api::product.product',
        {
            filters,
            populate: ['images', 'category', 'brand'],
            sort: sort as any,
            start: (pageNum - 1) * pageSizeNum,
            limit: pageSizeNum,
        }
        );

        const total = await strapi.entityService.count(
        'api::product.product',
        { filters }
        );

        return {
        data,
        meta: {
            pagination: {
            page: pageNum,
            pageSize: pageSizeNum,
            pageCount: Math.ceil(total / pageSizeNum),
            total,
            },
        },
        };
    },

    })
);
