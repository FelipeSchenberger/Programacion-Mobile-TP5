export default {
    routes: [
    {
        method: 'GET',
        path: '/products/search',
        handler: 'product.search',
        config: {
        auth: false
        }
    }
    ]
};