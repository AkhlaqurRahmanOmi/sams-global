import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'
import boundaries from 'eslint-plugin-boundaries'

const eslintConfig = [
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      '@typescript-eslint/ban-ts-comment': 'warn',
      '@typescript-eslint/no-empty-object-type': 'warn',
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars': [
        'warn',
        {
          vars: 'all',
          args: 'after-used',
          ignoreRestSiblings: false,
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          destructuredArrayIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^(_|ignore)',
        },
      ],
    },
  },
  {
    files: ['src/**/*.{js,jsx,ts,tsx,mjs,cjs}'],
    plugins: {
      boundaries,
    },
    settings: {
      'boundaries/elements': [
        { type: 'atom', pattern: 'src/components/atoms/*' },
        { type: 'molecule', pattern: 'src/components/molecules/*' },
        { type: 'organism', pattern: 'src/components/organisms/*' },
        { type: 'template', pattern: 'src/components/templates/*' },
        { type: 'lib', pattern: 'src/lib/**' },
        { type: 'content', pattern: 'src/content/**' },
        // Spec 16: admin UI code. Only the Payload app may import it; the public site never loads it (or `motion`).
        { type: 'admin', pattern: 'src/payload/admin/**' },
        { type: 'payload', pattern: 'src/payload/**' },
        { type: 'styles', pattern: 'src/styles/**' },
        { type: 'payload-app', pattern: 'src/app/\\(payload\\)/**' },
        { type: 'app', pattern: ['src/app/**', 'src/proxy.ts'] },
      ],
      'boundaries/include': ['src/**/*'],
    },
    rules: {
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          policies: [
            {
              from: { element: { type: 'atom' } },
              allow: { to: { element: { types: ['atom', 'lib', 'styles'] } } },
            },
            {
              from: { element: { type: 'molecule' } },
              allow: { to: { element: { types: ['molecule', 'atom', 'lib', 'styles'] } } },
            },
            {
              from: { element: { type: 'organism' } },
              allow: {
                to: { element: { types: ['organism', 'molecule', 'atom', 'lib', 'styles'] } },
              },
            },
            {
              from: { element: { type: 'template' } },
              allow: {
                to: {
                  element: {
                    types: ['template', 'organism', 'molecule', 'atom', 'lib', 'styles'],
                  },
                },
              },
            },
            {
              from: { element: { type: 'app' } },
              allow: {
                to: {
                  element: {
                    types: [
                      'app',
                      'template',
                      'organism',
                      'molecule',
                      'atom',
                      'lib',
                      'payload',
                      'styles',
                    ],
                  },
                },
              },
            },
            {
              from: { element: { type: 'payload-app' } },
              allow: {
                to: { element: { types: ['payload-app', 'lib', 'payload', 'admin', 'styles'] } },
              },
            },
            {
              from: { element: { type: 'payload' } },
              allow: { to: { element: { types: ['lib', 'payload'] } } },
            },
            {
              from: { element: { type: 'admin' } },
              allow: { to: { element: { types: ['admin', 'lib', 'payload', 'styles'] } } },
            },
            {
              from: { element: { type: 'lib' } },
              allow: { to: { element: { types: ['lib', 'payload', 'content'] } } },
            },
            {
              from: { element: { type: 'content' } },
              allow: { to: { element: { types: ['content'] } } },
            },
            {
              from: { element: { type: 'styles' } },
              allow: { to: { element: { types: ['styles'] } } },
            },
          ],
        },
      ],
    },
  },
  {
    ignores: ['.next/', 'src/payload-types.ts', 'src/payload-generated-schema.ts'],
  },
]

export default eslintConfig;
