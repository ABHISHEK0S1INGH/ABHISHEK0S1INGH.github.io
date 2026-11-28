// Tailwind CSS v3 is wired in through PostCSS directly: the @astrojs/tailwind
// integration does not support Astro 6+.
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
