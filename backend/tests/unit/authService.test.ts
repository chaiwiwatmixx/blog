// ทดสอบ authService - mock prisma, password utils, และ jwt utils
import { login, validateToken, logout } from '../../src/services/authService';

// Mock prisma client เพื่อไม่ต้องเชื่อมต่อฐานข้อมูลจริง
jest.mock('../../src/lib/prisma', () => ({
  prisma: {
    admin: {
      findUnique: jest.fn(),
    },
  },
}));

// Mock password utility
jest.mock('../../src/utils/password', () => ({
  comparePassword: jest.fn(),
}));

// Mock jwt utility
jest.mock('../../src/utils/jwt', () => ({
  signAccessToken: jest.fn(),
  verifyAccessToken: jest.fn(),
}));

// Import mocked modules เพื่อ type-safe access
import { prisma } from '../../src/lib/prisma';
import { comparePassword } from '../../src/utils/password';
import { signAccessToken, verifyAccessToken } from '../../src/utils/jwt';

// ข้อมูล admin จำลองสำหรับ test
const mockAdmin = {
  id: 'admin-id-001',
  email: 'admin@example.com',
  name: 'Test Admin',
  password: '$2b$12$hashedpassword',
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
};

// ข้อมูล admin ที่ไม่มี password field
const mockSafeAdmin = {
  id: 'admin-id-001',
  email: 'admin@example.com',
  name: 'Test Admin',
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
};

const mockToken = 'mock.jwt.token';

describe('authService', () => {
  // ล้าง mock ก่อนแต่ละ test
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ===== login =====
  describe('login()', () => {
    it('คืนค่า token และ admin เมื่อ credentials ถูกต้อง', async () => {
      // จัดเตรียม mock
      (prisma.admin.findUnique as jest.Mock).mockResolvedValue(mockAdmin);
      (comparePassword as jest.Mock).mockResolvedValue(true);
      (signAccessToken as jest.Mock).mockResolvedValue(mockToken);

      const result = await login('admin@example.com', 'correctpassword');

      // ตรวจสอบผลลัพธ์
      expect(result).not.toBeNull();
      expect(result?.token).toBe(mockToken);
      expect(result?.admin.email).toBe(mockAdmin.email);
      // password ต้องไม่อยู่ใน response
      expect((result?.admin as Record<string, unknown>)?.password).toBeUndefined();
    });

    it('คืนค่า null เมื่อไม่พบ admin', async () => {
      (prisma.admin.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await login('notfound@example.com', 'anypassword');

      expect(result).toBeNull();
      // ต้องไม่เรียก comparePassword ถ้าไม่มี admin
      expect(comparePassword).not.toHaveBeenCalled();
    });

    it('คืนค่า null เมื่อรหัสผ่านไม่ถูกต้อง', async () => {
      (prisma.admin.findUnique as jest.Mock).mockResolvedValue(mockAdmin);
      (comparePassword as jest.Mock).mockResolvedValue(false);

      const result = await login('admin@example.com', 'wrongpassword');

      expect(result).toBeNull();
      // ต้องไม่เรียก signAccessToken ถ้า password ผิด
      expect(signAccessToken).not.toHaveBeenCalled();
    });

    it('ค้นหา admin ด้วย email ที่ถูกต้อง', async () => {
      (prisma.admin.findUnique as jest.Mock).mockResolvedValue(mockAdmin);
      (comparePassword as jest.Mock).mockResolvedValue(true);
      (signAccessToken as jest.Mock).mockResolvedValue(mockToken);

      await login('admin@example.com', 'password');

      // ตรวจสอบว่า query ใช้ email ที่ถูกต้อง
      expect(prisma.admin.findUnique).toHaveBeenCalledWith({
        where: { email: 'admin@example.com' },
      });
    });

    it('สร้าง token พร้อม payload ที่ถูกต้อง', async () => {
      (prisma.admin.findUnique as jest.Mock).mockResolvedValue(mockAdmin);
      (comparePassword as jest.Mock).mockResolvedValue(true);
      (signAccessToken as jest.Mock).mockResolvedValue(mockToken);

      await login('admin@example.com', 'password');

      // ตรวจสอบว่า signAccessToken ได้รับ payload ถูกต้อง
      expect(signAccessToken).toHaveBeenCalledWith({
        sub: mockAdmin.id,
        email: mockAdmin.email,
        name: mockAdmin.name,
      });
    });
  });

  // ===== validateToken =====
  describe('validateToken()', () => {
    const mockPayload = {
      sub: mockAdmin.id,
      email: mockAdmin.email,
      name: mockAdmin.name,
      iat: 1700000000,
      exp: 1700086400,
    };

    it('คืนค่า admin และ payload เมื่อ token ถูกต้อง', async () => {
      (verifyAccessToken as jest.Mock).mockResolvedValue(mockPayload);
      (prisma.admin.findUnique as jest.Mock).mockResolvedValue(mockAdmin);

      const result = await validateToken(mockToken);

      expect(result).not.toBeNull();
      expect(result?.admin.email).toBe(mockAdmin.email);
      expect(result?.payload.sub).toBe(mockAdmin.id);
      // password ต้องไม่อยู่ใน response
      expect((result?.admin as Record<string, unknown>)?.password).toBeUndefined();
    });

    it('คืนค่า null เมื่อ token ไม่ถูกต้อง', async () => {
      (verifyAccessToken as jest.Mock).mockRejectedValue(new Error('INVALID_TOKEN'));

      const result = await validateToken('invalid.token');

      expect(result).toBeNull();
    });

    it('คืนค่า null เมื่อไม่พบ admin จาก token', async () => {
      (verifyAccessToken as jest.Mock).mockResolvedValue(mockPayload);
      (prisma.admin.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await validateToken(mockToken);

      expect(result).toBeNull();
    });

    it('ค้นหา admin ด้วย sub จาก payload', async () => {
      (verifyAccessToken as jest.Mock).mockResolvedValue(mockPayload);
      (prisma.admin.findUnique as jest.Mock).mockResolvedValue(mockAdmin);

      await validateToken(mockToken);

      expect(prisma.admin.findUnique).toHaveBeenCalledWith({
        where: { id: mockPayload.sub },
      });
    });
  });

  // ===== logout =====
  describe('logout()', () => {
    it('คืนค่า true เสมอ', () => {
      const result = logout();
      expect(result).toBe(true);
    });
  });

  // ===== sanitizeAdmin (ตรวจสอบผ่าน login) =====
  describe('sanitizeAdmin (via login)', () => {
    it('ลบ password field ออกจาก admin object', async () => {
      (prisma.admin.findUnique as jest.Mock).mockResolvedValue(mockAdmin);
      (comparePassword as jest.Mock).mockResolvedValue(true);
      (signAccessToken as jest.Mock).mockResolvedValue(mockToken);

      const result = await login('admin@example.com', 'password');

      // ตรวจสอบ fields ที่ควรมี
      expect(result?.admin.id).toBe(mockSafeAdmin.id);
      expect(result?.admin.email).toBe(mockSafeAdmin.email);
      expect(result?.admin.name).toBe(mockSafeAdmin.name);
      // ตรวจสอบว่าไม่มี password
      expect(Object.keys(result?.admin ?? {})).not.toContain('password');
    });
  });
});
