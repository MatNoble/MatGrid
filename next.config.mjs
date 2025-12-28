class VeliteWebpackPlugin {
  static started = false
  apply(compiler) {
    // Velite should only run once, not on every recompile or client/server split
    compiler.hooks.beforeCompile.tapPromise('VeliteWebpackPlugin', async () => {
      if (VeliteWebpackPlugin.started) return
      VeliteWebpackPlugin.started = true
      const { build } = await import('velite')
      await build({ watch: compiler.options.mode === 'development', clean: !compiler.options.mode === 'development' })
    })
  }
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  // We recommend using the VeliteWebpackPlugin to build content
  webpack: (config) => {
    config.plugins.push(new VeliteWebpackPlugin())
    return config
  },
  // Ensure we can use the generated alias
  // Note: tsconfig paths are usually enough, but sometimes explicit alias helps in edge cases
};

export default nextConfig;
