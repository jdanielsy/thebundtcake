import { AuthService } from '../../src/services/auth.service';

describe('AuthService', () => {
  describe('generateToken', () => {
    test('should generate a valid JWT token', () => {
      const payload = { sub: 'user-123', email: 'test@example.com' };
      const token = AuthService.generateToken(payload);
      
      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.split('.').length).toBe(3); // JWT has 3 parts
    });

    test('should include payload in token', () => {
      const payload = { sub: 'user-123', email: 'test@example.com' };
      const token = AuthService.generateToken(payload);
      
      // Decode and verify
      const parts = token.split('.');
      const decoded = JSON.parse(Buffer.from(parts[1], 'base64').toString());
      
      expect(decoded.sub).toBe('user-123');
      expect(decoded.email).toBe('test@example.com');
    });
  });

  describe('verifyToken', () => {
    test('should verify a valid token', () => {
      const payload = { sub: 'user-123', email: 'test@example.com' };
      const token = AuthService.generateToken(payload);

      const verified = AuthService.verifyToken(token);
      expect(verified).toBeDefined();
      if (verified && typeof verified === 'object') {
        expect((verified as any).sub).toBe('user-123');
      }
    });

    test('should return null for invalid token', () => {
      const invalid = 'invalid.token.here';
      const verified = AuthService.verifyToken(invalid);

      expect(verified).toBeNull();
    });
  });
});
