/** @type {import('jest').Config} */
module.exports = {
  // ใช้ ts-jest เป็น preset สำหรับ TypeScript
  preset: 'ts-jest',

  // รันใน Node.js environment
  testEnvironment: 'node',

  // โฟลเดอร์ที่มี test files
  roots: ['<rootDir>/tests'],

  // Pattern สำหรับ test files
  testMatch: ['**/*.test.ts'],

  // แปลง .js extensions ที่ใช้ใน NodeNext module resolution
  // ให้ ts-jest หา .ts files ได้ถูกต้อง
  // และ mock packages ที่มี ESM dependencies ที่ Jest transform ไม่ได้
  moduleNameMapper: {
    '^(\\.{1,2}/.+)\\.js$': '$1',
    // Mock isomorphic-dompurify เพราะมี ESM dependency (@exodus/bytes)
    'isomorphic-dompurify': '<rootDir>/tests/__mocks__/isomorphic-dompurify.js',
  },

  // ตั้งค่า ts-jest ให้ override module เป็น CommonJS สำหรับ Jest
  transform: {
    '^.+\\.tsx?$': [
      'ts-jest',
      {
        tsconfig: {
          // Override เป็น CommonJS เพราะ Jest ทำงานกับ CommonJS
          module: 'CommonJS',
          moduleResolution: 'Node',
          // ผ่อนปรน strict checks บางอย่างใน test files
          noUnusedLocals: false,
          noUnusedParameters: false,
          noImplicitReturns: false,
        },
      },
    ],
  },

  // ตัวแปร environment สำหรับ test
  testEnvironmentOptions: {},

  // รันก่อน modules ถูก import (สำคัญสำหรับ JWT_SECRET)
  setupFiles: ['<rootDir>/tests/setup-env.js'],

  // รันก่อนแต่ละ test suite
  setupFilesAfterEnv: [],

  // แสดงผลแบบละเอียด
  verbose: true,

  // ล้าง mock calls/instances ระหว่างแต่ละ test แต่ preserve implementations
  // ใช้ clearMocks แทน resetMocks เพื่อรักษา jest.mock factory implementations
  clearMocks: true,
};
