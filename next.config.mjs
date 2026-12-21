/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // React Compiler is off: its Babel worker processes run out of memory on
  // machines with ~4 GB RAM. Set to true (babel-plugin-react-compiler is
  // installed) on a machine with more headroom.
  reactCompiler: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
