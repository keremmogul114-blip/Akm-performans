// Yalnız gerçek hataya işaret eden kurallar yayını durdurur; biçim kuralları yoktur.
const { defineConfig } = require('eslint/config');
const expo = require('eslint-config-expo/flat');

module.exports = defineConfig([
  { ignores: ['dist*/**', 'node_modules/**', 'public/**', 'supabase/functions/**', 'tools/avatar/**', '.expo/**', 'docs/**'] },
  expo,
  { files: ['**/*.mjs'], languageOptions: { globals: { Buffer: 'readonly' } } },
  { rules: {
    'react/no-unescaped-entities': 'off',
    // React Compiler önerileri: hata değil, iyileştirme. Çalışan ekranları yeniden yazmamak için uyarı düzeyinde.
    'react-hooks/set-state-in-effect': 'warn', 'react-hooks/static-components': 'warn', 'react-hooks/purity': 'warn',
    'react-hooks/immutability': 'warn', 'react-hooks/preserve-manual-memoization': 'warn', 'react-hooks/refs': 'warn',
  } },
]);
