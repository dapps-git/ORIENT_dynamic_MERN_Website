import express from 'express';
import {
  getFeaturedProducts,
  getFeaturedProductBySlug,
  createFeaturedProduct,
  updateFeaturedProduct,
  deleteFeaturedProduct,
} from '../controllers/featuredProductController';
import { protect } from '../middleware/auth';

const router = express.Router();

// Public
router.get('/', getFeaturedProducts);
router.get('/:slug', getFeaturedProductBySlug);

// Protected
router.post('/', protect, createFeaturedProduct);
router.put('/:id', protect, updateFeaturedProduct);
router.delete('/:id', protect, deleteFeaturedProduct);

export default router;

