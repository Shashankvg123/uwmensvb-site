// server.js
require('dotenv').config();
const path = require('path');
const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const nodemailer = require('nodemailer');

const app = express();

// Security & parsing
app.use(helmet());
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limit the contact endpoint
const contactLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 5,              // 5 requests per minute
});
app.use('/api/contact', contactLimiter);

app.get('/pricing.html', (req, res) => res.redirect(302, '/contact.html'));

// Serve static files (your HTML/CSS) from the current directory
app.use(express.static(path.join(__dirname)));

// POST /api/contact -> send email to mensvb@uw.edu
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, message, website } = req.body || {};

    // Basic validation + honeypot
    if (website) return res.status(400).json({ ok: false, error: 'Bot detected.' });
    if (!name || !email || !message) {
      return res.status(400).json({ ok: false, error: 'Missing fields.' });
    }

    // Create transporter from env
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '465', 10),
      secure: process.env.SMTP_SECURE === 'true', // true for 465, false for 587
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const toEmail = process.env.TO_EMAIL || 'mensvb@uw.edu';
    const fromEmail = process.env.FROM_EMAIL || process.env.SMTP_USER;

    const mailOptions = {
      to: toEmail,
      from: fromEmail,
      subject: `Contact Form: ${name}`,
      replyTo: email,
      text:
`New message from the website contact form:

Name: ${name}
Email: ${email}

Message:
${message}
`,
      html:
`<p><strong>New message from the website contact form</strong></p>
<p><strong>Name:</strong> ${escapeHtml(name)}<br/>
<strong>Email:</strong> ${escapeHtml(email)}</p>
<p><strong>Message:</strong><br/>${escapeHtml(message).replace(/\\n/g, '<br/>')}</p>`
    };

    await transporter.sendMail(mailOptions);
    return res.json({ ok: true });
  } catch (err) {
    console.error('Contact error:', err);
    return res.status(500).json({ ok: false, error: 'Email failed to send.' });
  }
});

// Utility to prevent HTML injection in emails
function escapeHtml(s = '') {
  return s.replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[c])
  );
}

const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
