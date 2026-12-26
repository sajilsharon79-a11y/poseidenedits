import express from 'express';
import nodemailer from 'nodemailer';
import { body, param, query, validationResult } from 'express-validator';
import { isAdminConfigured, requireAdmin } from '../middleware/adminAuth.js';
import { updateServerEnv } from '../services/envConfig.js';
import {
  deleteEnquiry,
  listEnquiries,
  updateEnquiryStatus,
} from '../services/enquiriesStore.js';
import {
  addPortfolioItem,
  deletePortfolioItem,
  readPortfolioData,
  updatePortfolioItem,
  updatePortfolioSettings,
} from '../services/portfolioStore.js';
import {
  computeReviewsSummary,
  getAdminReviews,
  isSupabaseConfigured,
  resetSupabaseClient,
  testSupabaseConnection,
} from '../services/reviewsStore.js';

const router = express.Router();

// Safe public status check (exposes booleans only, never secrets)
router.get('/admin/status', (_req, res) => {
  res.status(200).json({
    success: true,
    adminConfigured: isAdminConfigured(),
    storageMode: isSupabaseConfigured() ? 'supabase' : 'local-json',
    smtpConfigured: Boolean(process.env.SMTP_USER && process.env.SMTP_PASS),
  });
});

// Unified Admin Platform Overview Analytics
router.get('/admin/overview', requireAdmin, async (_req, res) => {
  try {
    const [{ reviews, storageMode }, { enquiries, counts: enquiryCounts }, portfolio] =
      await Promise.all([
        getAdminReviews('all'),
        listEnquiries('all'),
        readPortfolioData(),
      ]);

    const approved = reviews.filter((r) => r.status === 'approved');
    const pending = reviews.filter((r) => r.status === 'pending');
    const rejected = reviews.filter((r) => r.status === 'rejected');

    const summary = computeReviewsSummary(approved);

    const recommendCount = approved.filter((r) => r.would_recommend).length;
    const recommendRate =
      approved.length > 0
        ? Math.round((recommendCount / approved.length) * 100)
        : 0;

    const serviceMap = new Map();
    for (const r of reviews) {
      const current = serviceMap.get(r.service) || {
        service: r.service,
        total: 0,
        approved: 0,
      };
      current.total += 1;
      if (r.status === 'approved') current.approved += 1;
      serviceMap.set(r.service, current);
    }

    const items = Array.isArray(portfolio.items) ? portfolio.items : [];
    const portfolioByCategory = {
      reels: items.filter((i) => i.category === 'reels').length,
      promos: items.filter((i) => i.category === 'promos').length,
      events: items.filter((i) => i.category === 'events').length,
    };

    const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    res.status(200).json({
      success: true,
      storageMode,
      kpis: {
        totalReviews: reviews.length,
        pendingReviews: pending.length,
        approvedReviews: approved.length,
        rejectedReviews: rejected.length,
        averageRating: summary.average,
        recommendRate,
        totalEnquiries: enquiryCounts.all,
        newEnquiries: enquiryCounts.new,
        portfolioItems: items.length,
      },
      ratingBreakdown: summary.breakdown,
      serviceStats: Array.from(serviceMap.values()),
      portfolioByCategory,
      recentEnquiries: enquiries.slice(0, 5),
      system: {
        adminConfigured: isAdminConfigured(),
        supabaseConfigured: isSupabaseConfigured(),
        smtpConfigured: Boolean(process.env.SMTP_USER && process.env.SMTP_PASS),
        contactTo: process.env.CONTACT_TO || 'sajilsharon79@gmail.com',
        allowedOrigins,
        uptimeSeconds: Math.round(process.uptime()),
      },
    });
  } catch (error) {
    console.error('Admin overview error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to load admin overview analytics.',
    });
  }
});

// --- Enquiries Inbox ---
router.get(
  '/admin/enquiries',
  requireAdmin,
  [query('status').optional().isIn(['new', 'replied', 'archived', 'all'])],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: 'Invalid status filter.' });
    }
    try {
      const data = await listEnquiries(req.query.status || 'all');
      return res.status(200).json({ success: true, ...data });
    } catch (error) {
      console.error('Admin enquiries list error:', error);
      return res.status(500).json({ success: false, message: 'Failed to load enquiries.' });
    }
  }
);

router.patch(
  '/admin/enquiries/:id',
  requireAdmin,
  [
    param('id').isUUID().withMessage('Invalid enquiry ID.'),
    body('status').isIn(['new', 'replied', 'archived']).withMessage('Invalid status.'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }
    try {
      const updated = await updateEnquiryStatus(req.params.id, req.body.status);
      if (!updated) {
        return res.status(404).json({ success: false, message: 'Enquiry not found.' });
      }
      return res.status(200).json({ success: true, enquiry: updated });
    } catch (error) {
      console.error('Admin enquiry update error:', error);
      return res.status(500).json({ success: false, message: 'Failed to update enquiry.' });
    }
  }
);

router.delete(
  '/admin/enquiries/:id',
  requireAdmin,
  [param('id').isUUID().withMessage('Invalid enquiry ID.')],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }
    try {
      const deleted = await deleteEnquiry(req.params.id);
      if (!deleted) {
        return res.status(404).json({ success: false, message: 'Enquiry not found.' });
      }
      return res.status(200).json({ success: true });
    } catch (error) {
      console.error('Admin enquiry delete error:', error);
      return res.status(500).json({ success: false, message: 'Failed to delete enquiry.' });
    }
  }
);

// --- Portfolio Manager ---
router.get('/admin/portfolio', requireAdmin, async (_req, res) => {
  try {
    const data = await readPortfolioData();
    return res.status(200).json({ success: true, ...data });
  } catch (error) {
    console.error('Admin portfolio load error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load portfolio.' });
  }
});

router.post(
  '/admin/portfolio',
  requireAdmin,
  [
    body('title').trim().isLength({ min: 3, max: 120 }).withMessage('Title must be 3–120 characters.'),
    body('subtitle').trim().isLength({ min: 3, max: 180 }).withMessage('Subtitle must be 3–180 characters.'),
    body('category').isIn(['reels', 'promos', 'events']).withMessage('Category must be reels, promos, or events.'),
    body('videoUrl').trim().notEmpty().withMessage('Video path or URL is required.'),
    body('description').trim().isLength({ min: 10, max: 800 }).withMessage('Description must be 10–800 characters.'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }
    try {
      const item = await addPortfolioItem(req.body);
      return res.status(201).json({ success: true, item });
    } catch (error) {
      console.error('Admin portfolio create error:', error);
      return res.status(500).json({ success: false, message: 'Failed to create portfolio item.' });
    }
  }
);

router.patch(
  '/admin/portfolio/:id',
  requireAdmin,
  [
    param('id').trim().notEmpty(),
    body('category').optional().isIn(['reels', 'promos', 'events']),
    body('title').optional().trim().isLength({ min: 3, max: 120 }),
    body('subtitle').optional().trim().isLength({ min: 3, max: 180 }),
    body('description').optional().trim().isLength({ min: 10, max: 800 }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }
    try {
      const updated = await updatePortfolioItem(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ success: false, message: 'Portfolio item not found.' });
      }
      return res.status(200).json({ success: true, item: updated });
    } catch (error) {
      console.error('Admin portfolio update error:', error);
      return res.status(500).json({ success: false, message: 'Failed to update portfolio item.' });
    }
  }
);

router.delete('/admin/portfolio/:id', requireAdmin, async (req, res) => {
  try {
    const deleted = await deletePortfolioItem(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Portfolio item not found.' });
    }
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Admin portfolio delete error:', error);
    return res.status(500).json({ success: false, message: 'Failed to delete portfolio item.' });
  }
});

router.patch(
  '/admin/portfolio-settings',
  requireAdmin,
  [
    body('driveUrl').optional().trim().isURL({ protocols: ['http', 'https'], require_protocol: true }).withMessage('Enter a valid Drive URL.'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }
  try {
      const settings = await updatePortfolioSettings(req.body);
      return res.status(200).json({ success: true, ...settings });
    } catch (error) {
      console.error('Admin portfolio settings error:', error);
      return res.status(500).json({ success: false, message: 'Failed to update portfolio settings.' });
    }
  }
);

// --- Live Configuration & Connection Tests ---
router.post(
  '/admin/config/supabase',
  requireAdmin,
  [
    body('supabaseUrl')
      .trim()
      .isURL({ protocols: ['https'], require_protocol: true })
      .withMessage('Enter a valid HTTPS Supabase Project URL.'),
    body('serviceRoleKey')
      .trim()
      .isLength({ min: 20 })
      .withMessage('Enter a valid Supabase service_role key.'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }

    const { supabaseUrl, serviceRoleKey } = req.body;
    try {
      await testSupabaseConnection(supabaseUrl, serviceRoleKey);
    } catch (err) {
      const rawError = err?.raw || {
        status: err?.status || null,
        statusText: err?.statusText || null,
        code: err?.code || err?.cause?.code || null,
        message: err?.message || null,
        details: err?.details || err?.cause?.message || null,
        hint: err?.hint || null,
      };
      console.error('Supabase connection test failed (raw error):', rawError);

      const msg = String(rawError.message || '');
      if (msg.includes('does not exist') || rawError.code === '42P01' || rawError.code === 'PGRST205') {
        return res.status(400).json({
          success: false,
          error: rawError,
          message:
            'Connected to Supabase, but the "reviews" table is missing. Run server/supabase/reviews_schema.sql in Supabase SQL Editor first.',
        });
      }

      const statusPart = rawError.status ? ` (HTTP ${rawError.status})` : '';
      const extraPart = rawError.hint || rawError.details ? ` — ${rawError.hint || rawError.details}` : '';
      return res.status(400).json({
        success: false,
        error: rawError,
        message: `Supabase connection failed${statusPart}: ${msg || 'Unknown error'}${extraPart}`,
      });
    }

    try {
      await updateServerEnv({
        SUPABASE_URL: supabaseUrl,
        SUPABASE_SERVICE_ROLE_KEY: serviceRoleKey,
      });
      resetSupabaseClient();
      return res.status(200).json({
        success: true,
        message: 'Supabase verified and saved! Reviews now persist in PostgreSQL.',
      });
    } catch (err) {
      console.error('Failed to persist Supabase config to .env:', err);
      return res.status(500).json({
        success: false,
        message:
          'Connection verified, but server/.env is read-only here. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your host environment variables.',
      });
    }
  }
);

router.post(
  '/admin/config/smtp',
  requireAdmin,
  [
    body('smtpUser').trim().isEmail().withMessage('Enter a valid Gmail address.'),
    body('smtpPass')
      .trim()
      .isLength({ min: 8 })
      .withMessage('Enter your Gmail 16-character App Password.'),
    body('contactTo').optional({ values: 'falsy' }).trim().isEmail(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }

    const smtpUser = req.body.smtpUser.trim();
    const smtpPass = req.body.smtpPass.replace(/\s+/g, '');
    const contactTo = (req.body.contactTo || process.env.CONTACT_TO || smtpUser).trim();

    try {
      const transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 465,
        secure: true,
        auth: { user: smtpUser, pass: smtpPass },
      });
      await transporter.verify();
    } catch (err) {
      return res.status(400).json({
        success: false,
        message: `Gmail SMTP check failed: ${err?.message || 'Check your Gmail address and 16-character App Password.'}`,
      });
    }

    try {
      await updateServerEnv({
        SMTP_USER: smtpUser,
        SMTP_PASS: smtpPass,
        CONTACT_TO: contactTo,
      });
      return res.status(200).json({
        success: true,
        message: 'Gmail SMTP verified and saved! Automated email alerts are now active.',
      });
    } catch (err) {
      console.error('Failed to persist SMTP config to .env:', err);
      return res.status(500).json({
        success: false,
        message:
          'SMTP verified, but server/.env is read-only here. Set SMTP_USER and SMTP_PASS in your host environment variables.',
      });
    }
  }
);

export default router;
