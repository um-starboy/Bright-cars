import express from 'express';
import { pool } from '../db/pool.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = express.Router();

// ============================================
// GET /api/cars — public listing with filters
// Query params: make, body_type, fuel_type, condition, min_price, max_price, search, sort
// ============================================
router.get('/', async (req, res) => {
  try {
    const {
      make, body_type, fuel_type, condition,
      min_price, max_price, search, sort, status,
    } = req.query;

    const conditions = [];
    const values = [];
    let idx = 1;

    // Default: only show available cars on the public site unless status specified
    conditions.push(`status = $${idx++}`);
    values.push(status || 'available');

    if (make) {
      conditions.push(`make ILIKE $${idx++}`);
      values.push(make);
    }
    if (body_type) {
      conditions.push(`body_type = $${idx++}`);
      values.push(body_type);
    }
    if (fuel_type) {
      conditions.push(`fuel_type = $${idx++}`);
      values.push(fuel_type);
    }
    if (condition) {
      conditions.push(`condition = $${idx++}`);
      values.push(condition);
    }
    if (min_price) {
      conditions.push(`price >= $${idx++}`);
      values.push(min_price);
    }
    if (max_price) {
      conditions.push(`price <= $${idx++}`);
      values.push(max_price);
    }
    if (search) {
      conditions.push(`(make ILIKE $${idx} OR model ILIKE $${idx})`);
      values.push(`%${search}%`);
      idx++;
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    let orderBy = 'created_at DESC';
    if (sort === 'price_asc') orderBy = 'price ASC';
    if (sort === 'price_desc') orderBy = 'price DESC';
    if (sort === 'year_desc') orderBy = 'year DESC';
    if (sort === 'mileage_asc') orderBy = 'mileage ASC';

    const result = await pool.query(
      `SELECT * FROM cars ${whereClause} ORDER BY ${orderBy}`,
      values
    );

    res.json({ cars: result.rows, count: result.rowCount });
  } catch (err) {
    console.error('GET /cars error:', err.message);
    res.status(500).json({ error: 'Failed to fetch cars.' });
  }
});

// ============================================
// GET /api/cars/filters — distinct filter option values (for dropdowns)
// ============================================
router.get('/filters', async (req, res) => {
  try {
    const [makes, bodyTypes, fuelTypes] = await Promise.all([
      pool.query(`SELECT DISTINCT make FROM cars WHERE status = 'available' ORDER BY make`),
      pool.query(`SELECT DISTINCT body_type FROM cars WHERE status = 'available' ORDER BY body_type`),
      pool.query(`SELECT DISTINCT fuel_type FROM cars WHERE status = 'available' ORDER BY fuel_type`),
    ]);
    const priceRange = await pool.query(
      `SELECT MIN(price) as min, MAX(price) as max FROM cars WHERE status = 'available'`
    );

    res.json({
      makes: makes.rows.map(r => r.make),
      bodyTypes: bodyTypes.rows.map(r => r.body_type),
      fuelTypes: fuelTypes.rows.map(r => r.fuel_type),
      priceRange: priceRange.rows[0],
    });
  } catch (err) {
    console.error('GET /cars/filters error:', err.message);
    res.status(500).json({ error: 'Failed to fetch filter options.' });
  }
});

// ============================================
// GET /api/cars/:id — public single car detail + gallery images
// ============================================
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const carResult = await pool.query('SELECT * FROM cars WHERE id = $1', [id]);
    if (carResult.rowCount === 0) {
      return res.status(404).json({ error: 'Car not found.' });
    }

    const imagesResult = await pool.query(
      'SELECT * FROM car_images WHERE car_id = $1 ORDER BY sort_order ASC',
      [id]
    );

    res.json({ car: carResult.rows[0], images: imagesResult.rows });
  } catch (err) {
    console.error('GET /cars/:id error:', err.message);
    res.status(500).json({ error: 'Failed to fetch car.' });
  }
});

// ============================================
// POST /api/cars — admin: create car
// ============================================
router.post('/', requireAuth, async (req, res) => {
  try {
    const {
      make, model, year, price, mileage, fuel_type, transmission, body_type,
      condition, color, vin, description, featured, status, cover_image_url,
      images, // array of { image_url, cloudinary_public_id }
    } = req.body;

    if (!make || !model || !year || price == null) {
      return res.status(400).json({ error: 'make, model, year, and price are required.' });
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const result = await client.query(
        `INSERT INTO cars
          (make, model, year, price, mileage, fuel_type, transmission, body_type,
           condition, color, vin, description, featured, status, cover_image_url)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
         RETURNING *`,
        [make, model, year, price, mileage || 0, fuel_type || 'petrol',
         transmission || 'automatic', body_type || 'sedan', condition || 'used',
         color || null, vin || null, description || null, !!featured,
         status || 'available', cover_image_url || null]
      );

      const car = result.rows[0];

      if (Array.isArray(images) && images.length > 0) {
        for (let i = 0; i < images.length; i++) {
          await client.query(
            `INSERT INTO car_images (car_id, image_url, cloudinary_public_id, sort_order)
             VALUES ($1, $2, $3, $4)`,
            [car.id, images[i].image_url, images[i].cloudinary_public_id || null, i]
          );
        }
      }

      await client.query('COMMIT');
      res.status(201).json({ car });
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  } catch (err) {
    console.error('POST /cars error:', err.message);
    if (err.code === '23505') {
      return res.status(409).json({ error: 'A car with this VIN already exists.' });
    }
    res.status(500).json({ error: 'Failed to create car.' });
  }
});

// ============================================
// PUT /api/cars/:id — admin: update car
// ============================================
router.put('/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const fields = [
      'make', 'model', 'year', 'price', 'mileage', 'fuel_type', 'transmission',
      'body_type', 'condition', 'color', 'vin', 'description', 'featured',
      'status', 'cover_image_url',
    ];

    const updates = [];
    const values = [];
    let idx = 1;

    for (const field of fields) {
      if (req.body[field] !== undefined) {
        updates.push(`${field} = $${idx++}`);
        values.push(req.body[field]);
      }
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields provided to update.' });
    }

    values.push(id);
    const result = await pool.query(
      `UPDATE cars SET ${updates.join(', ')} WHERE id = $${idx} RETURNING *`,
      values
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Car not found.' });
    }

    res.json({ car: result.rows[0] });
  } catch (err) {
    console.error('PUT /cars/:id error:', err.message);
    res.status(500).json({ error: 'Failed to update car.' });
  }
});

// ============================================
// DELETE /api/cars/:id — admin: delete car (cascades to images)
// ============================================
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM cars WHERE id = $1 RETURNING id', [id]);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Car not found.' });
    }

    res.json({ success: true, id });
  } catch (err) {
    console.error('DELETE /cars/:id error:', err.message);
    res.status(500).json({ error: 'Failed to delete car.' });
  }
});

// ============================================
// POST /api/cars/:id/images — admin: add image to gallery
// ============================================
router.post('/:id/images', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { image_url, cloudinary_public_id, sort_order } = req.body;

    if (!image_url) {
      return res.status(400).json({ error: 'image_url is required.' });
    }

    const result = await pool.query(
      `INSERT INTO car_images (car_id, image_url, cloudinary_public_id, sort_order)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [id, image_url, cloudinary_public_id || null, sort_order || 0]
    );

    res.status(201).json({ image: result.rows[0] });
  } catch (err) {
    console.error('POST /cars/:id/images error:', err.message);
    res.status(500).json({ error: 'Failed to add image.' });
  }
});

// ============================================
// DELETE /api/cars/:carId/images/:imageId — admin: remove image
// ============================================
router.delete('/:carId/images/:imageId', requireAuth, async (req, res) => {
  try {
    const { imageId } = req.params;
    const result = await pool.query(
      'DELETE FROM car_images WHERE id = $1 RETURNING *',
      [imageId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Image not found.' });
    }

    res.json({ success: true, image: result.rows[0] });
  } catch (err) {
    console.error('DELETE image error:', err.message);
    res.status(500).json({ error: 'Failed to delete image.' });
  }
});

export default router;
