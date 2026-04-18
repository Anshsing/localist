// routes/reservation.route.js
import express from 'express';
import {
  reserveProduct,
  listReservationsForShop,
  getUnreadCountForShop,
  markReservationRead,
  markAllReadForShop,
  confirmReservation,
  markSold,
  markUnsold,
  getReservationStatsForShop
} from '../controllers/reservation.controller.js';
import { protect, restrictTo } from '../middlewares/authMiddleware.js';


const router = express.Router();

// user creates reservation
router.post('/reserve', protect, reserveProduct);

// shop pages
router.get('/shop/:shopId', protect, restrictTo(['shopowner', 'admin', 'superadmin']), listReservationsForShop);
router.get('/shop/:shopId/unread-count', protect, restrictTo(['shopowner', 'admin', 'superadmin']), getUnreadCountForShop);

// mark read
router.patch('/:id/mark-read', protect, restrictTo(['shopowner', 'admin', 'superadmin']), markReservationRead);
router.patch('/shop/:shopId/mark-all-read', protect, restrictTo(['shopowner', 'admin', 'superadmin']), markAllReadForShop);

// actions
router.patch('/:id/confirm', protect, restrictTo(['shopowner', 'admin', 'superadmin']), confirmReservation);
router.patch('/:id/mark-sold', protect, restrictTo(['shopowner', 'admin', 'superadmin']), markSold);
router.patch('/:id/mark-unsold', protect, restrictTo(['shopowner', 'admin', 'superadmin']), markUnsold);

// stats
router.get("/shop/:shopId/stats", protect, restrictTo(["shopowner", "admin","superadmin"]), getReservationStatsForShop);

export default router;
