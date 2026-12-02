import express from 'express';
import mongoose from 'mongoose';
import ProductReview from '../models/ProductReview.js';
import { getFallbackDb, saveFallbackDb } from '../utils/dbFallback.js';

const router = express.Router();

// @desc    Get all reviews for a product
// @route   GET /api/product-reviews/:productId
// @access  Public
router.get('/:productId', async (req, res) => {
  try {
    const { productId } = req.params;
    let reviews = [];

    if (mongoose.connection.readyState === 1 && mongoose.Types.ObjectId.isValid(productId)) {
      reviews = await ProductReview.find({ product: productId })
        .sort({ createdAt: -1 })
        .lean();
    } else {
      const db = getFallbackDb();
      reviews = (db.productReviews || [])
        .filter((r) => String(r.product) === String(productId))
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    const totalReviews = reviews.length;
    const averageRating =
      totalReviews > 0
        ? Number((reviews.reduce((sum, r) => sum + Number(r.rating || 5), 0) / totalReviews).toFixed(1))
        : 0;

    res.json({ reviews, averageRating, totalReviews });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Create a review for a product (name optional, images WebP compressed on client)
// @route   POST /api/product-reviews/:productId
// @access  Public
router.post('/:productId', async (req, res) => {
  try {
    const { productId } = req.params;
    const { name, rating, comment, images } = req.body;

    const numRating = Number(rating);
    if (!Number.isInteger(numRating) || numRating < 1 || numRating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    const trimmedComment = String(comment || '').trim();
    if (!trimmedComment) {
      return res.status(400).json({ message: 'Please write a review comment' });
    }

    const reviewerName = String(name || '').trim() || 'Anonymous';
    const cleanImages = Array.isArray(images)
      ? images.filter((img) => typeof img === 'string' && img.startsWith('data:image/')).slice(0, 3)
      : [];

    if (mongoose.connection.readyState === 1 && mongoose.Types.ObjectId.isValid(productId)) {
      const created = await ProductReview.create({
        product: productId,
        name: reviewerName,
        rating: numRating,
        comment: trimmedComment,
        images: cleanImages,
        verified: true,
      });
      return res.status(201).json(created);
    }

    const db = getFallbackDb();
    if (!Array.isArray(db.productReviews)) {
      db.productReviews = [];
    }
    const newReview = {
      _id: `rev-${Date.now()}`,
      product: productId,
      name: reviewerName,
      rating: numRating,
      comment: trimmedComment,
      images: cleanImages,
      verified: true,
      createdAt: new Date().toISOString(),
    };
    db.productReviews.unshift(newReview);
    saveFallbackDb(db);
    return res.status(201).json(newReview);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

export default router;

