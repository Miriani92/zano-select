// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const eslintPluginPrettierRecommended = require('eslint-plugin-prettier/recommended');

module.exports = defineConfig([
  expoConfig,
  eslintPluginPrettierRecommended,
  {
    // Edge Functions run on Deno, not in the app bundle.
    ignores: ['dist/*', 'supabase/functions/**'],
  },
  {
    rules: {
      // AGENTS.md: always use the @/* alias, never relative parent imports.
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['../*'],
              message:
                'Use the @/* alias instead of relative parent imports (e.g. @/components/Foo instead of ../components/Foo).',
            },
          ],
        },
      ],
    },
  },
]);
