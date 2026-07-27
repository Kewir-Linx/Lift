const crypto = require('crypto');

function createPasswordResetToken(email) {
  const payload = Buffer.from(JSON.stringify({ email, exp: Date.now() + 1000 * 60 * 60 })).toString('base64url');
  const signature = crypto.createHash('sha256').update(payload).digest('hex');
  return `${payload}.${signature}`;
}

function verifyPasswordResetToken(token) {
  if (!token || typeof token !== 'string') throw new Error('Invalid token');
  const [payload, signature] = token.split('.');
  if (!payload || !signature) throw new Error('Invalid token');
  const expected = crypto.createHash('sha256').update(payload).digest('hex');
  if (expected !== signature) throw new Error('Invalid token');
  const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  if (decoded.exp && decoded.exp < Date.now()) throw new Error('Token expired');
  return decoded;
}

function buildResetLink(email, token) {
  const encodedEmail = encodeURIComponent(email);
  return `http://localhost:3000/reset-password.html?email=${encodedEmail}&token=${token}`;
}

module.exports = {
  createPasswordResetToken,
  verifyPasswordResetToken,
  buildResetLink
};
