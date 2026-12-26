import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import { body, validationResult } from 'express-validator';
import nodemailer from 'nodemailer';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import reviewsRouter from './routes/reviews.js';
import adminRouter from './routes/admin.js';
import { createEnquiry } from './services/enquiriesStore.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const CONTACT_TO = process.env.CONTACT_TO || 'sajilsharon79@gmail.com';

// Trust reverse proxies (Vercel, Render, Railway, etc.) for accurate rate-limit IPs
app.set('trust proxy', 1);

// Security headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// Strict CORS configuration
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser / same-origin requests (e.g. curl, healthchecks)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin) || /^http:\/\/localhost:\d+$/.test(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '16kb' }));

// Rate limiter for contact enquiries: 5 requests per 15 minutes per IP
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many enquiries sent from this IP. Please wait 15 minutes or email sajilsharon79@gmail.com directly.',
  },
});

// Helper to escape HTML in email templates
function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Create reusable Nodemailer transporter
function createMailTransporter() {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: { user, pass },
  });
}

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'poseiden-edits-api',
    timestamp: new Date().toISOString(),
  });
});

// Portfolio endpoint reading from server/data/portfolio.json
app.get('/api/portfolio', async (req, res) => {
  try {
    const dataPath = path.join(__dirname, 'data', 'portfolio.json');
    const raw = await fs.readFile(dataPath, 'utf-8');
    const portfolio = JSON.parse(raw);
    const category = typeof req.query.category === 'string' ? req.query.category.toLowerCase() : 'all';

    const items =
      category && category !== 'all'
        ? portfolio.items.filter((item) => item.category === category)
        : portfolio.items;

    res.status(200).json({
      success: true,
      count: items.length,
      items,
      comparison: portfolio.comparison,
      driveUrl: portfolio.driveUrl,
    });
  } catch (error) {
    console.error('Error reading portfolio data:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to load portfolio items.',
    });
  }
});

// Contact enquiry endpoint with validation, honeypot check, and Nodemailer
app.post(
  '/api/contact',
  contactLimiter,
  [
    body('name')
      .trim()
      .notEmpty()
      .withMessage('Name is required.')
      .isLength({ min: 2, max: 80 })
      .withMessage('Name must be between 2 and 80 characters.'),
    body('email')
      .trim()
      .notEmpty()
      .withMessage('Email address is required.')
      .isEmail()
      .withMessage('Please enter a valid email address.')
      .normalizeEmail(),
    body('projectType')
      .trim()
      .notEmpty()
      .withMessage('Please select a project type.')
      .isLength({ max: 80 })
      .withMessage('Project type is too long.'),
    body('message')
      .trim()
      .notEmpty()
      .withMessage('Project details are required.')
      .isLength({ min: 10, max: 2000 })
      .withMessage('Message must be between 10 and 2000 characters.'),
  ],
  async (req, res) => {
    // Honeypot anti-spam trap (hidden field must stay empty)
    if (req.body.website && String(req.body.website).trim() !== '') {
      await createEnquiry({
        name,
        email,
        projectType,
        message,
        emailSent: true,
      });

      return res.status(200).json({
        success: true,
        message: 'Thank you! Your project enquiry has been received.',
      });
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg,
        errors: errors.array(),
      });
    }

    const { name, email, projectType, message } = req.body;
    const transporter = createMailTransporter();

    if (!transporter) {
      await createEnquiry({
        name,
        email,
        projectType,
        message,
        emailSent: false,
      });
      return res.status(200).json({
        success: true,
        savedOnly: true,
        message: 'Enquiry saved in Poseiden Edits Admin Inbox! Sajil will follow up via email shortly.',
      });
    }

    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeProjectType = escapeHtml(projectType);
    const safeMessage = escapeHtml(message).replace(/\n/g, '<br />');

    try {
      await transporter.sendMail({
        from: `"Poseiden Edits Website" <${process.env.SMTP_USER}>`,
        to: CONTACT_TO,
        replyTo: email,
        subject: `[Poseiden Edits] New ${projectType} Enquiry from ${name}`,
        text: [
          'New Project Enquiry — Poseiden Edits',
          '--------------------------------------',
          `Name: ${name}`,
          `Email: ${email}`,
          `Project Type: ${projectType}`,
          '',
          'Message:',
          message,
        ].join('\n'),
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0B0D12; color: #F5F7FA; padding: 24px; border-radius: 12px; border: 1px solid #1E293B;">
            <h2 style="margin: 0 0 16px; color: #3B82F6;">New Project Enquiry — Poseiden Edits</h2>
            <p style="margin: 0 0 8px;"><strong>Client Name:</strong> ${safeName}</p>
            <p style="margin: 0 0 8px;"><strong>Reply-To Email:</strong> ${safeEmail}</p>
            <p style="margin: 0 0 16px;"><strong>Project Type:</strong> ${safeProjectType}</p>
            <div style="background: #111827; padding: 16px; border-radius: 8px; border: 1px solid #1F2937; line-height: 1.6;">
              <strong style="display: block; margin-bottom: 8px; color: #94A3B8;">Project Details:</strong>
              ${safeMessage}
            </div>
            <p style="margin: 16px 0 0; font-size: 12px; color: #64748B;">Sent from Poseiden Edits portfolio contact form.</p>
          </div>
        `,
      });

      await createEnquiry({
        name,
        email,
        projectType,
        message,
        emailSent: true,
      });

      return res.status(200).json({
        success: true,
        message: 'Enquiry sent! Sajil will reply to your email shortly.',
      });
    } catch (error) {
      console.error('Nodemailer send error:', error);
      return res.status(500).json({
        success: false,
        message: 'Unable to send your message right now. Please try again or email sajilsharon79@gmail.com directly.',
      });
    }
  }
);

// Reviews & Unified Admin Platform endpoints
app.use('/api', reviewsRouter);
app.use('/api', adminRouter);

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('Unhandled server error:', err.message);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error.',
  });
});

// Start HTTP server when run directly (Render, Railway, local dev)
const isDirectExecution =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isDirectExecution) {
  app.listen(PORT, () => {
    console.log(`Poseiden Edits API listening on http://localhost:${PORT}`);
  });
}

export default app;
