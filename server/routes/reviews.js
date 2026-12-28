import express from 'express';
import rateLimit from 'express-rate-limit';
import { body, param, query, validationResult } from 'express-validator';
import {
  isAdminConfigured,
  requireAdmin,
  signAdminToken,
  TOKEN_TTL_MS,
  verifyAdminPassword,
  verifyReviewActionToken,
} from '../middleware/adminAuth.js';
import {
  createPendingReview,
  deleteReviewById,
  getAdminReviews,
  getPublicApprovedReviews,
  getReviewById,
  updateReviewStatus,
} from '../services/reviewsStore.js';
import {
  renderModerationPage,
  sendReviewApprovalEmail,
} from '../services/reviewMailer.js';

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
    body('email')
      .trim()
      .notEmpty()
      .withMessage('Your email address is required.')
      .isEmail()
      .withMessage('Please enter a valid email address.')
      .isLength({ max: 160 })
      .withMessage('Email address is too long.')
      .normalizeEmail(),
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
      const reviewPayload = {
        name: req.body.name,
        email: req.body.email,
        service: req.body.service,
        likedMost: req.body.likedMost,
        couldBeBetter: req.body.couldBeBetter || '',
        wouldRecommend: req.body.wouldRecommend,
        rating: req.body.rating,
        comment: req.body.comment,
      };

      const created = await createPendingReview(reviewPayload);

      let emailNotified = false;
      try {
        const result = await sendReviewApprovalEmail({
          review: {
            id: created.id,
            name: reviewPayload.name,
            reviewer_email: reviewPayload.email,
            service: reviewPayload.service,
            liked_most: reviewPayload.likedMost,
            could_be_better: reviewPayload.couldBeBetter,
            would_recommend: reviewPayload.wouldRecommend,
            rating: reviewPayload.rating,
            comment: reviewPayload.comment,
          },
          req,
        });
        emailNotified = Boolean(result?.sent);
      } catch (mailErr) {
        console.error('Review approval email failed:', mailErr?.message || mailErr);
      }

      return res.status(201).json({
        success: true,
        reviewId: created.id,
        status: created.status,
        emailNotified,
        message: emailNotified
          ? 'Review submitted. Sajil has been emailed to approve it before it appears publicly.'
          : 'Review submitted and saved as pending. It will appear once approved by Sajil.',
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

// 2b. Signed email moderation link — GET renders a scanner-safe confirmation page
const moderationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
});

function getSiteUrl() {
  const firstOrigin = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')[0]
    .trim();
  return firstOrigin || '/';
}

router.get('/reviews/moderate', moderationLimiter, async (req, res) => {
  const token = String(req.query.token || '');
  const verified = verifyReviewActionToken(token);
  const siteUrl = getSiteUrl();

  if (!verified) {
    return res.status(400).send(
      renderModerationPage({
        title: 'Link expired or invalid',
        heading: 'Approval link is invalid or expired',
        message: 'This moderation link has expired or was altered. Please sign in on /admin to moderate the review.',
        siteUrl,
        isError: true,
      })
    );
  }

  try {
    const review = await getReviewById(verified.reviewId);
    if (!review) {
      return res.status(404).send(
        renderModerationPage({
          title: 'Review not found',
          heading: 'Review not found',
          message: 'This review may have already been deleted.',
          siteUrl,
          isError: true,
        })
      );
    }

    const actionWord = verified.action === 'approved' ? 'approve' : 'reject';
    return res.status(200).send(
      renderModerationPage({
        title: `Confirm ${actionWord}`,
        heading: `Confirm: ${actionWord} this review?`,
        message:
          verified.action === 'approved'
            ? 'Approving publishes this review publicly on Poseiden Edits (the reviewer email stays private).'
            : 'Rejecting keeps this review hidden from the public website.',
        review,
        action: verified.action,
        token,
        siteUrl,
      })
    );
  } catch (error) {
    console.error('Review moderation GET error:', error);
    return res.status(500).send(
      renderModerationPage({
        title: 'Moderation error',
        heading: 'Could not load review',
        message: 'Please try again shortly or moderate it inside /admin.',
        siteUrl,
        isError: true,
      })
    );
  }
});

// 2c. Signed email moderation link — POST commits the approval/rejection
router.post(
  '/reviews/moderate',
  moderationLimiter,
  express.urlencoded({ extended: false }),
  async (req, res) => {
    const token = String(req.body?.token || req.query?.token || '');
    const verified = verifyReviewActionToken(token);
    const siteUrl = getSiteUrl();

    if (!verified) {
      return res.status(400).send(
        renderModerationPage({
          title: 'Link expired or invalid',
          heading: 'Approval link is invalid or expired',
          message: 'Please sign in on /admin to moderate this review.',
          siteUrl,
          isError: true,
        })
      );
    }

    try {
      const updated = await updateReviewStatus(verified.reviewId, verified.action);
      if (!updated) {
        return res.status(404).send(
          renderModerationPage({
            title: 'Review not found',
            heading: 'Review not found',
            message: 'This review may have already been deleted.',
            siteUrl,
            isError: true,
          })
        );
      }

      const approved = verified.action === 'approved';
      return res.status(200).send(
        renderModerationPage({
          title: approved ? 'Review approved' : 'Review rejected',
          heading: approved ? 'Review approved' : 'Review rejected',
          message: approved
            ? 'This review is now published on Poseiden Edits. The client email remains private.'
            : 'This review has been marked rejected and remains hidden from visitors.',
          review: updated,
          action: verified.action,
          siteUrl,
        })
      );
    } catch (error) {
      console.error('Review moderation POST error:', error);
      return res.status(500).send(
        renderModerationPage({
          title: 'Moderation error',
          heading: 'Could not update review',
          message: 'Please try again shortly or moderate it inside /admin.',
          siteUrl,
          isError: true,
        })
      );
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
