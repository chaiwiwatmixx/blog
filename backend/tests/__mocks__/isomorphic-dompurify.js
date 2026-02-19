// Mock สำหรับ isomorphic-dompurify ใน test environment
// หลีกเลี่ยง ESM dependencies ที่ Jest ไม่สามารถ transform ได้
const mockSanitize = (input) => input;

module.exports = {
  default: { sanitize: mockSanitize },
  sanitize: mockSanitize,
};
