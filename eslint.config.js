import eslint from '@eslint/js';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';
import prettierPlugin from 'eslint-plugin-prettier';

export default defineConfig([
  {
    ignores: ['**/node_modules/**', '**/dist/**'],
    files: ['src/**/*.ts'],

    extends: [eslint.configs.recommended, ...tseslint.configs.recommended],

    languageOptions: {
      globals: {
        process: 'readonly',
      },
    },
    plugins: {
      prettier: prettierPlugin,
    },
    rules: {
      'prettier/prettier': 'error',
    },
  },
]);
