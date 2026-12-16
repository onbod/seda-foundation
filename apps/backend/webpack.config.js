// Nest CLI webpack override.
//
// The shared workspace packages (@dbc/database, @dbc/validation, @dbc/types)
// ship TypeScript source as ES modules, which Node can't load directly.
// Bundling them into dist/main.js (instead of leaving them as external
// `require`s like the rest of node_modules) compiles them with the backend.
const path = require("path");
const webpack = require("webpack");

module.exports = (options) => {
  // Webpack emits a single bundle, so tsconfig's rootDir (src/) only gets in
  // the way of compiling the workspace packages' sources.
  for (const rule of options.module?.rules ?? []) {
    for (const use of [rule, ...(Array.isArray(rule.use) ? rule.use : [])]) {
      if (use && use.loader === "ts-loader") {
        use.options = {
          ...use.options,
          compilerOptions: {
            ...use.options?.compilerOptions,
            rootDir: path.resolve(__dirname, "../.."),
          },
        };
      }
    }
  }

  // Bundle every dependency into dist/main.js. On Vercel the function runs
  // from a folder without the workspace's node_modules, so external
  // `require("@nestjs/core")` calls fail there. Nest loads some optional
  // packages lazily (microservices, websockets, ...); skip those that
  // aren't installed instead of failing the build.
  const optional = new Set([
    "@nestjs/microservices",
    "@nestjs/microservices/microservices-module",
    "@nestjs/websockets",
    "@nestjs/websockets/socket-module",
    "@nestjs/platform-socket.io",
    "@fastify/static",
    "@fastify/view",
    "class-transformer",
    "class-transformer/storage",
    "class-validator",
    "cache-manager",
  ]);
  const plugins = [
    ...(options.plugins ?? []),
    // One file only: lazily loaded chunks might not be shipped with the function.
    new webpack.optimize.LimitChunkCountPlugin({ maxChunks: 1 }),
    new webpack.IgnorePlugin({
      checkResource(resource) {
        if (!optional.has(resource)) return false;
        try {
          require.resolve(resource, { paths: [__dirname] });
          return false;
        } catch {
          return true;
        }
      },
    }),
  ];

  return {
    ...options,
    externals: [],
    plugins,
  };
};
