const path = require('path');
const ESLintPlugin = require('eslint-webpack-plugin');

module.exports = {
  entry: './src/index.js', // Main entry file
  output: {
    filename: 'bundle.js',
    path: path.resolve(__dirname, 'dist'),
    clean: true, // Cleans the output directory before building
  },
  mode: 'production', // Enables production optimizations, including tree shaking
  module: {
    rules: [
      {
        test: /\.js$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: {
            presets: ['@babel/preset-env'], // Ensures modern JS is transpiled
          },
        },
      },
    ],
  },
  optimization: {
    usedExports: true, // Tree-shaking configuration
  },
  resolve: {
    extensions: ['.js', '.jsx'], // Resolve these extensions
  },
  plugins: [
    new ESLintPlugin({
      extensions: ['js', 'jsx'], // Enable ESLint for these file types
    }),
  ],
};
