import express from 'express';
import multer from 'multer';
import cloudinary from '../config/cloudinary.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = express.Router();

// Store file in memory, then stream to Cloudinary (no disk writes needed)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 }, // 8MB max per image
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image files are allowed.'));
    }
    cb(null, true);
  },
});

async function streamToCloudinary(buffer, folder) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image' },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
    stream.end(buffer);
  });
}

// ============================================
// POST /api/upload — admin: upload a single image to Cloudinary
// Form field name: "image"
// ============================================
router.post('/', requireAuth, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided.' });
    }

    const uploadResult = await streamToCloudinary(req.file.buffer, 'bright-cars');

    res.status(201).json({
      image_url: uploadResult.secure_url,
      cloudinary_public_id: uploadResult.public_id,
    });
  } catch (err) {
    console.error('POST /upload error:', err.message);
    res.status(500).json({ error: 'Image upload failed.' });
  }
});

// ============================================
// POST /api/upload/sell — PUBLIC: upload images for the "Sell Your Car" form
// No auth required (seller isn't logged in), but rate-limited at the server level
// and restricted to a max of 6 files, stored in a separate Cloudinary folder.
// Form field name: "images" (up to 6 files)
// ============================================
router.post('/sell', upload.array('images', 6), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'Please provide at least 1 image.' });
    }
    if (req.files.length > 6) {
      return res.status(400).json({ error: 'Maximum 6 images allowed.' });
    }

    const uploads = await Promise.all(
      req.files.map((file) => streamToCloudinary(file.buffer, 'bright-cars/sell-submissions'))
    );

    res.status(201).json({
      images: uploads.map((u) => ({
        image_url: u.secure_url,
        cloudinary_public_id: u.public_id,
      })),
    });
  } catch (err) {
    console.error('POST /upload/sell error:', err.message);
    res.status(500).json({ error: 'Image upload failed.' });
  }
});

export default router;
