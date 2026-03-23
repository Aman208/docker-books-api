const esbuild = require("esbuild");

esbuild
  .build({
    entryPoints: ["src/server.js"],   // start point — esbuild traces all require() from here
    bundle: true,                      // inline all local imports into one file
    platform: "node",                  // target Node.js — not browser
    target: "node20",                  // match the Node version in your Docker image
    outfile: "dist/server.js",         // single output file
    minify: true,                      // remove whitespace, shorten variable names
    sourcemap: false,                  // no sourcemaps needed in production
    external: [                        // do NOT bundle these — keep as external requires
      // Native addons and packages with binary bindings cannot be bundled
      "pg-native",
      // dotenv reads files at runtime — cannot be bundled
      "dotenv",
    ],
    // Mark ALL node_modules as external
    // pg uses native bindings + dynamic requires that break when bundled
    packages: "external",
  })
  .then(() => {
    console.log("Build successful → dist/server.js");
  })
  .catch((err) => {
    console.error("Build failed:", err);
    process.exit(1);
  });