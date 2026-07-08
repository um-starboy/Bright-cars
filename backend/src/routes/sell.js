import express from 'express';
import { pool } from '../db/pool.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = express.Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_IMAGES = 6;

// ============================================
// POST /api/sell — public: submit "Sell Your Car" form
// Body: { seller_name, seller_email, seller_phone, make, model, year, mileage,
//         fuel_type, transmission, body_type, condition, color, vin,
//         asking_price, notes, images: [{ image_url, cloudinary_public_id }] }
// ============================================
router.post('/', async (req, res) => {
  try {
    const {
      seller_name, seller_email, seller_phone,
      make, model, year, mileage,
      fuel_type, transmission, body_type, condition, color, vin,
      asking_price, notes, images,
    } = req.body;

    if (!seller_name || !seller_email || !seller_phone) {
      return res.status(400).json({ error: 'Your name, email, and phone number are required.' });
    }
    if (!EMAIL_REGEX.test(seller_email)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    if (!make || !model || !year) {
      return res.status(400).json({ error: 'Car make, model, and year are required.' });
    }
    if (!Array.isArray(images) || images.length === 0) {
      return res.status(400).json({ error: 'Please upload at least 1 photo of the car (up to 6).' });
    }
    if (images.length > MAX_IMAGES) {
      return res.status(400).json({ error: `You can upload a maximum of ${MAX_IMAGES} photos.` });
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const result = await client.query(
        `INSERT INTO sell_submissions
          (seller_name, seller_email, seller_phone, make, model, year, mileage,
           fuel_type, transmission, body_type, condition, color, vin, asking_price, notes)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
         RETURNING *`,
        [seller_name.trim(), seller_email.trim(), seller_phone.trim(),
         make.trim(), model.trim(), year, mileage || 0,
         fuel_type || null, transmission || null, body_type || null,
         condition || null, color || null, vin || null,
         asking_price || null, notes?.trim() || null]
      );

      const submission = result.rows[0];

      for (let i = 0; i < images.length; i++) {
        await client.query(
          `INSERT INTO sell_submission_images (submission_id, image_url, cloudinary_public_id, sort_order)
           VALUES ($1, $2, $3, $4)`,
          [submission.id, images[i].image_url, images[i].cloudinary_public_id || null, i]
        );
      }

      await client.query('COMMIT');
      res.status(201).json({ submission });
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  } catch (err) {
    console.error('POST /sell error:', err.message);
    res.status(500).json({ error: 'Failed to submit your car. Please try again.' });
  }
});

// ============================================
// GET /api/sell — admin: view all sell submissions (with images)
// ============================================
router.get('/', requireAuth, async (req, res) => {
  try {
    const submissionsResult = await pool.query(
      `SELECT * FROM sell_submissions ORDER BY created_at DESC`
    );

    const submissions = submissionsResult.rows;
    if (submissions.length === 0) {
      return res.json({ submissions: [] });
    }

    const ids = submissions.map(s => s.id);
    const imagesResult = await pool.query(
      `SELECT * FROM sell_submission_images WHERE submission_id = ANY($1) ORDER BY sort_order ASC`,
      [ids]
    );

    const imagesBySubmission = {};
    for (const img of imagesResult.rows) {
      if (!imagesBySubmission[img.submission_id]) imagesBySubmission[img.submission_id] = [];
      imagesBySubmission[img.submission_id].push(img);
    }

    const withImages = submissions.map(s => ({
      ...s,
      images: imagesBySubmission[s.id] || [],
    }));

    res.json({ submissions: withImages });
  } catch (err) {
    console.error('GET /sell error:', err.message);
    res.status(500).json({ error: 'Failed to fetch sell submissions.' });
  }
});

// ============================================
// PUT /api/sell/:id — admin: update submission status
// ============================================
router.put('/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['new', 'reviewed', 'contacted', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status value.' });
    }

    const result = await pool.query(
      `UPDATE sell_submissions SET status = $1 WHERE id = $2 RETURNING *`,
      [status, id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Submission not found.' });
    }

    res.json({ submission: result.rows[0] });
  } catch (err) {
    console.error('PUT /sell/:id error:', err.message);
    res.status(500).json({ error: 'Failed to update submission.' });
  }
});

export default router;
