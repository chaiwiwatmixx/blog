import { SignJWT, jwtVerify, type JWTPayload } from 'jose';

export type AccessTokenPayload = JWTPayload & {
  sub: string;
  email: string;
  name: string;
};

const ACCESS_TOKEN_EXPIRY = '24h';

const getSecretKey = (): Uint8Array => {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET ต้องถูกตั้งค่าและยาวอย่างน้อย 32 ตัวอักษร');
  }

  return new TextEncoder().encode(secret);
};

const secretKey = getSecretKey();

export const signAccessToken = async (payload: AccessTokenPayload): Promise<string> => {
  // เซ็น access token ด้วย HS256 และกำหนดอายุ 24 ชั่วโมง
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(ACCESS_TOKEN_EXPIRY)
    .sign(secretKey);
};

export const verifyAccessToken = async (token: string): Promise<AccessTokenPayload> => {
  const { payload } = await jwtVerify(token, secretKey);

  if (!payload.sub || typeof payload.email !== 'string' || typeof payload.name !== 'string') {
    throw new Error('INVALID_TOKEN');
  }

  return {
    ...payload,
    sub: String(payload.sub),
    email: payload.email,
    name: payload.name,
  };
};
