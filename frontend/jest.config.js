// Jest configuration สำหรับ Next.js 14 frontend
// ใช้ next/jest transformer ที่รองรับ Next.js features ครบถ้วน
const nextJest = require('next/jest');

const createJestConfig = nextJest({
  // บอก Next.js ว่า root directory อยู่ที่ไหน (สำหรับ next.config.js และ .env)
  dir: './',
});

/** @type {import('jest').Config} */
const customJestConfig = {
  // ใช้ jsdom environment สำหรับ React component tests
  testEnvironment: 'jest-environment-jsdom',

  // โหลด jest-dom matchers ก่อนแต่ละ test suite
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],

  // Pattern สำหรับ test files
  testMatch: ['**/__tests__/**/*.test.tsx', '**/__tests__/**/*.test.ts'],

  // Module name mapper สำหรับ path aliases (@/)
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
  },

  // Ignore patterns
  testPathIgnorePatterns: ['<rootDir>/node_modules/', '<rootDir>/.next/'],

  // Transform ignore สำหรับ node_modules บางตัว
  transformIgnorePatterns: ['node_modules/(?!(lucide-react)/)'],
};

module.exports = createJestConfig(customJestConfig);
