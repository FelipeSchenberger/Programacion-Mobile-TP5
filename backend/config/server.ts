export default ({ env }) => ({
  host: '0.0.0.0',
  port: 1337,
  url: env('URL', 'http://127.0.0.1:1337'),

  app: {
    keys: env.array('APP_KEYS'),
  },

  webhooks: {
    populateRelations: env.bool('WEBHOOKS_POPULATE_RELATIONS', false),
  },
});
