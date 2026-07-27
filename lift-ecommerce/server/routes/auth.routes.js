const express = require('express');
const router = express.Router();
const { createPasswordResetToken, verifyPasswordResetToken, buildResetLink } = require('../utils/auth');

const users = [];
const resetRequests = new Map();

const nodemailer = require('nodemailer');
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});
await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'reset your password',
    text: `Click the following link to reset your password: ${resetLink}`
});
function findUserByEmail(email) {
  return users.find((user) => user.email && user.email.toLowerCase() === email.toLowerCase());
}

router.post('/forgot-password', (req, res) => {
  const email = String(req.body?.email || '').trim();
  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  const user = findUserByEmail(email);
  if (!user) {
    return res.status(200).json({ message: 'If that email is registered, a reset link was prepared.' });
  }

  const token = createPasswordResetToken(email);
  resetRequests.set(token, { email, createdAt: Date.now() });
  const resetLink = buildResetLink(email, token);

  console.log(`[auth] Password reset link for ${email}: ${resetLink}`);

  return res.status(200).json({
    message: 'Password reset link created. Check your email for confirmation.',
    resetLink
  });
});

router.post('/reset-password', (req, res) => {
  const { email, token, password, confirmPassword } = req.body || {};
  if (!email || !token || !password || !confirmPassword) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  if (password !== confirmPassword) {
    return res.status(400).json({ error: 'Passwords do not match' });
  }

  try {
    const payload = verifyPasswordResetToken(token);
    if (payload.email !== email) {
      return res.status(400).json({ error: 'Reset token is not valid for this email' });
    }

    const user = findUserByEmail(email);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    user.password = password;
    resetRequests.delete(token);
    return res.status(200).json({ message: 'Password created successfully' });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
});

router.post('/register', (req, res) => {
  const { email, password, first, last, username, phone, address, city, country } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const existing = findUserByEmail(email);
  if (existing) {
    return res.status(409).json({ error: 'User already exists' });
  }

  users.push({ email, password, first, last, username, phone, address, city, country });
  return res.status(201).json({ message: 'User registered' });
});

router.post('/login', (req, res) => {
  const { identifier, password } = req.body || {};
  if (!identifier || !password) {
    return res.status(400).json({ error: 'Identifier and password are required' });
  }

  const user = users.find((candidate) => {
    const emailMatch = candidate.email && candidate.email.toLowerCase() === String(identifier).toLowerCase();
    const usernameMatch = candidate.username && candidate.username.toLowerCase() === String(identifier).toLowerCase();
    return emailMatch || usernameMatch;
  });

  if (!user || user.password !== password) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  return res.status(200).json({ message: 'Login successful', user });
});

module.exports = router;
