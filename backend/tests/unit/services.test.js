const { hashPassword, comparePassword, verifyToken, generateToken } = require('../../src/services/authService');
const { validateEmail } = require('../../src/utils/validators');

describe('authService - Unit Tests', () => {
  describe('hashPassword', () => {
    test('retorna un hash diferente al password original', async () => {
      const password = 'miPassword123';
      const hash = await hashPassword(password);
      expect(hash).not.toBe(password);
      expect(hash.startsWith('$2')).toBe(true);
    });

    test('dos hashes del mismo password son distintos (salt único)', async () => {
      const hash1 = await hashPassword('same');
      const hash2 = await hashPassword('same');
      expect(hash1).not.toBe(hash2);
    });
  });

  describe('comparePassword', () => {
    test('retorna true para password correcto', async () => {
      const password = 'correctPassword';
      const hash = await hashPassword(password);
      const result = await comparePassword(password, hash);
      expect(result).toBe(true);
    });

    test('retorna false para password incorrecto', async () => {
      const hash = await hashPassword('correctPassword');
      const result = await comparePassword('wrongPassword', hash);
      expect(result).toBe(false);
    });
  });

  describe('generateToken + verifyToken', () => {
    test('genera token válido y puede verificarse', () => {
      const user = { id: 1, email: 'test@surfer.local', role: 'client' };
      const token = generateToken(user);
      expect(typeof token).toBe('string');

      const decoded = verifyToken(token);
      expect(decoded.id).toBe(user.id);
      expect(decoded.email).toBe(user.email);
      expect(decoded.role).toBe(user.role);
    });

    test('lanza error con token inválido', () => {
      expect(() => verifyToken('token-falso')).toThrow();
    });
  });
});

describe('validateEmail - Unit Tests', () => {
  test('acepta emails válidos', () => {
    expect(validateEmail('user@example.com')).toBe(true);
    expect(validateEmail('admin@surfer.local')).toBe(true);
    expect(validateEmail('test+tag@domain.co')).toBe(true);
  });

  test('rechaza emails inválidos', () => {
    expect(validateEmail('not-an-email')).toBe(false);
    expect(validateEmail('@nodomain.com')).toBe(false);
    expect(validateEmail('noatsign')).toBe(false);
    expect(validateEmail('')).toBe(false);
  });
});
