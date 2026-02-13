const express = require('express');
const path = require('path');
const upload = require('../utils/upload');
const { protect, restaurantOnly } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/upload/image
// @desc    Upload single image (restaurant logo or menu item)
// @access  Private (restaurant only)
router.post(
  '/image',
  protect,
  restaurantOnly,
  upload.single('image'),
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'لم يتم رفع أي ملف',
      });
    }

    const fileUrl = `/uploads/${req.file.filename}`;

    res.status(201).json({
      success: true,
      url: fileUrl,
      file: {
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        mimeType: req.file.mimetype,
      },
    });
  }
);

module.exports = router;

