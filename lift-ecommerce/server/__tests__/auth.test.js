const test = require('node:test');
const assert = require('assert');
const { createPasswordResetToken, verifyPasswordResetToken, buildResetLink } = require('../utils/auth');

test('creates and verifies a reset token', () => {
  const token = createPasswordResetToken('user@example.com');
  const payload = verifyPasswordResetToken(token);
  assert.strictEqual(payload.email, 'user@example.com');
});

test('builds a reset link with email and token', () => {
  const link = buildResetLink('user@example.com', 'abc123');
  assert.match(link, /reset-password/);
  assert.match(link, /email=user%40example.com/);
  assert.match(link, /token=abc123/);
});
