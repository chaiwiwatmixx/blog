import bcrypt from 'bcrypt';

const DEFAULT_COST = 12;

const getSaltRounds = (): number => {
  const costEnv = process.env.BCRYPT_COST;
  const cost = costEnv ? Number(costEnv) : DEFAULT_COST;
  return Number.isFinite(cost) && cost >= 10 ? cost : DEFAULT_COST;
};

export const hashPassword = async (password: string): Promise<string> => {
  return bcrypt.hash(password, getSaltRounds());
};

export const comparePassword = async (password: string, hashed: string): Promise<boolean> => {
  return bcrypt.compare(password, hashed);
};
