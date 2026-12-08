const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");
const nodeLibs = require("node-libs-react-native");

const projectRoot = __dirname;
const monorepoRoot = path.resolve(projectRoot, "../..");

const config = getDefaultConfig(projectRoot);

config.watchFolders = [monorepoRoot];
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, "node_modules"),
  path.resolve(monorepoRoot, "node_modules"),
];

const emptyShim = path.resolve(projectRoot, "shims/empty.js");
config.resolver.extraNodeModules = {
  ...nodeLibs,
  net: emptyShim,
  tls: emptyShim,
  crypto: emptyShim,
  bufferutil: emptyShim,
  "utf-8-validate": emptyShim,
};

module.exports = config;
