// ตั้งค่า environment variables สำหรับ test environment
// ต้องรันก่อน modules ถูก import (setupFiles)
process.env.JWT_SECRET = 'test-secret-key-that-is-long-enough-32chars!!';
process.env.BCRYPT_COST = '10';
