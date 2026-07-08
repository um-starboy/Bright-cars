import express from 'express';
import { pool } from '../db/pool.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = express.Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// ============================================
// POST /api/inquiries — public: submit contact / inquiry form
// ============================================
router.post('/', async (req, res) => {
  try {
    const { car_id, name, email, phone, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email, and message are required.' });
    }
    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }

    const result = await pool.query(
      `INSERT INTO inquiries (car_id, name, email, phone, message)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [car_id || null, name.trim(), email.trim(), phone?.trim() || null, message.trim()]
    );

    res.status(201).json({ inquiry: result.rows[0] });
  } catch (err) {
    console.error('POST /inquiries error:', err.message);
    res.status(500).json({ error: 'Failed to submit inquiry. Please try again.' });
  }
});

// ============================================
// GET /api/inquiries — admin: view all inquiries
// ============================================
router.get('/', requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT i.*, c.make, c.model, c.year
       FROM inquiries i
       LEFT JOIN cars c ON i.car_id = c.id
       ORDER BY i.created_at DESC`
    );
    res.json({ inquiries: result.rows });
  } catch (err) {
    console.error('GET /inquiries error:', err.message);
    res.status(500).json({ error: 'Failed to fetch inquiries.' });
  }
});

// ============================================
// PUT /api/inquiries/:id — admin: update inquiry status
// ============================================
router.put('/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['new', 'contacted', 'closed'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status value.' });
    }

    const result = await pool.query(
      `UPDATE inquiries SET status = $1 WHERE id = $2 RETURNING *`,
      [status, id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Inquiry not found.' });
    }

    res.json({ inquiry: result.rows[0] });
  } catch (err) {
    console.error('PUT /inquiries/:id error:', err.message);
    res.status(500).json({ error: 'Failed to update inquiry.' });
  }
});

export default router;
