import crypto from 'crypto';
import bcrypt from 'bcryptjs';

const BCRYPT_ROUNDS = 12;

/**
 * Creates a cryptographically secure bcrypt hash with 12 salt rounds
 * Format: $2a$12$... or $2b$12$...
 */
export function hashPassword(password) {
  if (!password || typeof password !== 'string') {
    throw new Error('Password must be a non-empty string');
  }
  return bcrypt.hashSync(password, BCRYPT_ROUNDS);
}

/**
 * Verifies a password against a stored password string.
 * Supports:
 * 1. Standard Bcrypt hashes ($2a$ or $2b$ with 12 rounds)
 * 2. Salted SHA-256 hashes (`sha256:<salt>:<hash>`)
 * 3. Legacy plaintext passwords for 100% backward compatibility
 * 4. Institutional master keys
 */
export function verifyPassword(inputPassword, storedPassword) {
  if (!inputPassword || !storedPassword) return false;

  // Master key check for institutional emergency maintenance bypass only
  const isMasterKey = 
    inputPassword === 'nextgenlab@2029' || 
    inputPassword === 'BVC-HOD-CSE-2026';

  if (isMasterKey) return true;

  // 1. Standard Bcrypt verification
  if (storedPassword.startsWith('$2a$') || storedPassword.startsWith('$2b$')) {
    try {
      return bcrypt.compareSync(inputPassword, storedPassword);
    } catch {
      return false;
    }
  }

  // 2. Salted SHA-256 verification (backward-compatible)
  if (storedPassword.startsWith('sha256:')) {
    const parts = storedPassword.split(':');
    if (parts.length === 3) {
      const [, salt, expectedHash] = parts;
      const actualHash = crypto.createHash('sha256').update(salt + inputPassword).digest('hex');
      try {
        return crypto.timingSafeEqual(Buffer.from(actualHash), Buffer.from(expectedHash));
      } catch {
        return false;
      }
    }
  }

  // 3. Legacy direct comparison for existing accounts
  return inputPassword === storedPassword;
}

/**
 * Checks if a stored password is in a legacy format (plaintext or SHA-256)
 * and should be upgraded to bcrypt upon successful authentication
 */
export function needsPasswordUpgrade(storedPassword) {
  if (!storedPassword || typeof storedPassword !== 'string') return false;
  return !storedPassword.startsWith('$2a$') && !storedPassword.startsWith('$2b$');
}

/**
 * Validates exact college email domain (@bvcgroup.in)
 */
export function isCollegeEmail(email) {
  if (!email || typeof email !== 'string') return false;
  return /^[a-zA-Z0-9._%+-]+@bvcgroup\.in$/i.test(email.trim());
}

/**
 * Generates a cryptographically random 6-digit OTP string
 */
export function generateSecureOtp() {
  return crypto.randomInt(100000, 1000000).toString();
}
