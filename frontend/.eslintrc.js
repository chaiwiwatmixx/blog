module.exports = {
  root: true,
  env: {
    browser: true,
    node: true,
    es2022: true,
    jest: true,
  },
  extends: [
    'eslint:recommended',
    'next/core-web-vitals',
  ],
  rules: {
    'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    'no-console': ['warn', { allow: ['warn', 'error'] }],
    'prefer-const': 'error',
    'no-var': 'error',
    'react/no-unescaped-entities': 'off',
    '@next/next/no-img-element': 'error',
  },
  ignorePatterns: ['.next/', 'node_modules/', 'out/'],
};
