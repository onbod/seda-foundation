// Nest CLI webpack override.
//
// The shared workspace packages (@dbc/database, @dbc/validation, @dbc/types)
// ship TypeScript source as ES modules, which Node can't load directly.
// Bundling them into dist/main.js (instead of leaving them as external
// `require`s like the rest of node_modules) compiles them with the backend.
const nodeExternals = require("webpack-node-externals");

const path = require("path");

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

  return {
    ...options,
    externals: [nodeExternals({ allowlist: [/^@dbc\//] })],
  };
};
