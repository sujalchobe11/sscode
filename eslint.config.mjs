import { defineConfig, globalIgnores } from 'eslint/config';
import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';

export default defineConfig([
  ...nextCoreWebVitals,
  // The complete, separately-built Vite import has its own checks and toolchain.
  // Internal links are full-document navigations by design (shared chrome + native pages).
  { rules: { '@next/next/no-html-link-for-pages': 'off' } },
  globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts', 'sscode/**', 'src/homepage/**']),
]);
