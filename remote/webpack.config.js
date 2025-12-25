const { shareAll, withModuleFederationPlugin } = require('@angular-architects/module-federation/webpack');

module.exports = withModuleFederationPlugin({

  name: 'remote',

  exposes: {
    //'./Component': './src/app/app.component.ts',
    './remote':'./src/app/app.component.ts',
    './module': './src/app/feature/dashboard/dashboard.module.ts'
  },

  shared: {
    ...shareAll({ singleton: true, strictVersion: true, requiredVersion: 'auto' }),
  },

});
