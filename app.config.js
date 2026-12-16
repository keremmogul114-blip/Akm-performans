// app.json'u okur; web sürümü bir alt klasörde yayınlanacaksa (GitHub Pages) adres önekini ekler.
module.exports = ({ config }) => ({
  ...config,
  experiments: { ...config.experiments, baseUrl: process.env.EXPO_BASE_URL || '' },
});
