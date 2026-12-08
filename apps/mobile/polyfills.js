const processShim = require("process");
const { Buffer } = require("buffer");

const g = globalThis;
const previous = g.process;

if (previous && previous.env) {
  processShim.env = Object.assign({}, processShim.env, previous.env);
}
if (!processShim.env) processShim.env = {};
if (!processShim.env.NODE_ENV && typeof __DEV__ !== "undefined") {
  processShim.env.NODE_ENV = __DEV__ ? "development" : "production";
}
if (typeof processShim.version !== "string") processShim.version = "";
processShim.browser = true;

g.process = processShim;
if (!g.Buffer) g.Buffer = Buffer;
if (!g.global) g.global = g;
