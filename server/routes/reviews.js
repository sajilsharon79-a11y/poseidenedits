import express from 'express';
import rateLimit from 'express-rate-limit';
import { body, param, query, validationResult } from 'express-validator';
import {
  isAdminConfigured,
  requireAdmin,
  signAdminToken,
  TOKEN_TTL_MS,
  verifyAdminPassword,
} from '../middleware/adminAuth.js';
import {
  createPendingReview,
  deleteReviewById,
  getAdminReviews,
  getPublicApprovedReviews,
  updateReviewStatus,
} from '../services/reviewsStore.js';

const router = express.Router();

export const ALLOWED_SERVICES = [
  'Instagram Reels & Shorts',
  'Brand Promos & Ads',
  'Event & 4K Live Shoots',
  'CapCut PC Studio Precision',
];

// Rate limiter for public review submission: 5 per 30 minutes per IP
const reviewSubmitLimiter = rateLimit({
  windowMs: 30 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many review submissions from this IP. Please try again later.',
  },
});

// Rate limiter for admin login: 10 failed attempts per 1 minute per IP
const adminLoginLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many failed login attempts. Please wait 1 minute before retrying.',
  },
});

// 1. Public: Get approved reviews + Amazon-style summary across all approved reviews
router.get(
  '/reviews',
  [
    query('sort').optional().isIn(['newest', 'highest', 'lowest']),
    query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
    query('offset').optional().isInt({ min: 0, max: 5000 }).toInt(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid query parameters.',
      });
    }

    try {
      const sort = req.query.sort || 'newest';
      const limit = Number(req.query.limit) || 4;
      const offset = Number(req.query.offset) || 0;

      const data = await getPublicApprovedReviews({ sort, limit, offset });
      return res.status(200).json({
        success: true,
        ...data,
      });
    } catch (error) {
      console.error('Failed to load approved reviews:', error);
      return res.status(500).json({
        success: false,
        message: 'Unable to load client reviews right now.',
      });
    }
  }
);

// 2. Public: Submit a new review (saved as 'pending' until admin approves)
router.post(
  '/reviews',
  reviewSubmitLimiter,
  [
    body('name')
      .trim()
      .notEmpty()
      .withMessage('Your name is required.')
      .isLength({ min: 2, max: 80 })
      .withMessage('Name must be between 2 and 80 characters.'),
    body('service')
      .trim()
      .isIn(ALLOWED_SERVICES)
      .withMessage('Please choose one of our existing services.'),
    body('likedMost')
      .trim()
      .notEmpty()
      .withMessage('Please share what you liked most.')
      .isLength({ min: 3, max: 300 })
      .withMessage('What you liked most must be between 3 and 300 characters.'),
    body('couldBeBetter')
      .optional({ values: 'falsy' })
      .trim()
      .isLength({ max: 300 })
      .withMessage('Suggestions must be 300 characters or fewer.'),
    body('wouldRecommend')
      .isBoolean()
      .withMessage('Please select Yes or No for recommendation.')
      .toBoolean(),
    body('rating')
      .isInt({ min: 1, max: 5 })
      .withMessage('Star rating must be between 1 and 5.')
      .toInt(),
    body('comment')
      .trim()
      .isLength({ min: 20, max: 1000 })
      .withMessage('Comment must be between 20 and 1000 characters.'),
  ],
  async (req, res) => {
    // Honeypot spam trap
    if (req.body.website && String(req.body.website).trim() !== '') {
      return res.status(200).json({
        success: true,
        message: 'Thank you! Your review has been submitted for approval.',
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

    // Basic anti-spam URL flood check
    const combinedText = `${req.body.likedMost} ${req.body.comment}`;
    const urlMatches = combinedText.match(/https?:\/\//gi) || [];
    if (urlMatches.length > 1) {
      return res.status(400).json({
        success: false,
        message: 'Please remove promotional links from your review.',
      });
    }

    try {
      const created = await createPendingReview({
        name: req.body.name,
        service: req.body.service,
        likedMost: req.body.likedMost,
        couldBeBetter: req.body.couldBeBetter || '',
        wouldRecommend: req.body.wouldRecommend,
        rating: req.body.rating,
        comment: req.body.comment,
      });

      return res.status(201).json({
        success: true,
        reviewId: created.id,
        status: created.status,
        message: 'Thank you for your feedback! Your review is pending approval and will appear once verified.',
      });
    } catch (error) {
      console.error('Error saving pending review:', error);
      return res.status(500).json({
        success: false,
        message: 'Unable to save your review right now. Please try again shortly.',
      });
    }
  }
);

// 3. Admin Login (verifies ADMIN_PASSWORD on server, returns short-lived signed token)
router.post(
  '/admin/login',
  adminLoginLimiter,
  [
    body('password')
      .isString()
      .notEmpty()
      .withMessage('Admin password is required.'),
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg,
      });
    }

    if (!isAdminConfigured()) {
      return res.status(503).json({
        success: false,
        message: 'ADMIN_PASSWORD is not configured on the server (.env).',
      });
    }

    if (!verifyAdminPassword(req.body.password)) {
      return res.status(401).json({
        success: false,
        message: 'Incorrect admin password.',
      });
    }

    return res.status(200).json({
      success: true,
      token: signAdminToken(),
      expiresInSeconds: TOKEN_TTL_MS / 1000,
    });
  }
);

// 4. Admin: List reviews by status (pending | approved | rejected | all)
router.get(
  '/admin/reviews',
  requireAdmin,
  [query('status').optional().isIn(['pending', 'approved', 'rejected', 'all'])],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: 'Invalid status filter.' });
    }

    try {
      const status = req.query.status || 'all';
      const data = await getAdminReviews(status);
      return res.status(200).json({
        success: true,
        ...data,
      });
    } catch (error) {
      console.error('Admin fetch reviews error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to load reviews.',
      });
    }
  }
);

// 5. Admin: Approve or reject a review
router.patch(
  '/admin/reviews/:id',
  requireAdmin,
  [
    param('id').isUUID().withMessage('Invalid review ID.'),
    body('status').isIn(['approved', 'rejected', 'pending']).withMessage('Invalid status.'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg,
      });
    }

    try {
      const updated = await updateReviewStatus(req.params.id, req.body.status);
      if (!updated) {
        return res.status(404).json({ success: false, message: 'Review not found.' });
      }
      return res.status(200).json({
        success: true,
        review: updated,
      });
    } catch (error) {
      console.error('Admin update review error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to update review status.',
      });
    }
  }
);

// 6. Admin: Delete a review
router.delete(
  '/admin/reviews/:id',
  requireAdmin,
  [param('id').isUUID().withMessage('Invalid review ID.')],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg,
      });
    }

    try {
      const deleted = await deleteReviewById(req.params.id);
      if (!deleted) {
        return res.status(404).json({ success: false, message: 'Review not found.' });
      }
      return res.status(200).json({ success: true });
    } catch (error) {
      console.error('Admin delete review error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to delete review.',
      });
    }
  }
);

export default router;
