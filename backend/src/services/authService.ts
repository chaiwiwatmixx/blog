import type { Admin } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { comparePassword } from '../utils/password';
import { signAccessToken, verifyAccessToken, type AccessTokenPayload } from '../utils/jwt';

export type SafeAdmin = Omit<Admin, 'password'>;

const sanitizeAdmin = (admin: Admin): SafeAdmin => {
  const { password: _password, ...safeAdmin } = admin;
  void _password;
  return safeAdmin;
};

export const login = async (
  email: string,
  password: string,
): Promise<{ token: string; admin: SafeAdmin } | null> => {
  const admin = await prisma.admin.findUnique({ where: { email } });

  if (!admin) {
    return null;
  }

  const isValid = await comparePassword(password, admin.password);
  if (!isValid) {
    return null;
  }

  const token = await signAccessToken({
    sub: admin.id,
    email: admin.email,
    name: admin.name,
  });

  return { token, admin: sanitizeAdmin(admin) };
};

export const validateToken = async (
  token: string,
): Promise<{ admin: SafeAdmin; payload: AccessTokenPayload } | null> => {
  try {
    const payload = await verifyAccessToken(token);
    const admin = await prisma.admin.findUnique({ where: { id: payload.sub } });

    if (!admin) {
      return null;
    }

    return {
      admin: sanitizeAdmin(admin),
      payload,
    };
  } catch (error) {
    void error;
    return null;
  }
};

export const logout = (): boolean => true;
