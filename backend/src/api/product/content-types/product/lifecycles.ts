export default {
    async beforeDelete(event) {
    const { where } = event.params;
    
    // En lugar de eliminar, marcar como borrado
    await strapi.entityService.update('api::product.product', where.id, {
        data: {
        deletedAt: new Date(),
        active: false
        }
    });
    
    // Prevenir la eliminación real
    event.state = 'cancel';
    }
};