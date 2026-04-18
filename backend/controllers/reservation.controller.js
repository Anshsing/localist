// controllers/reservation.controller.js
import mongoose from 'mongoose';
import Product from '../models/Product.model.js';
import Reservation from '../models/Reservation.model.js';
import { getIo } from '../socket.js';


export const reserveProduct = async (req, res) => {
  try {
    // --- auth ---
    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    const userId = req.user._id;

    // --- accept productId or product (backwards compat) ---
    const productId = req.body.productId || req.body.product;
    const quantity = Number(req.body.quantity ?? 1);

    if (!productId) return res.status(400).json({ message: "productId required" });
    if (!Number.isInteger(quantity) || quantity <= 0) return res.status(400).json({ message: "quantity must be a positive integer" });
    if (!mongoose.isValidObjectId(productId)) return res.status(400).json({ message: "Invalid product id" });

    // --- start transaction ---
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
      const now = new Date();
      const expiresAt = new Date(now.getTime() + 5 * 60 * 1000); // 5 mins expiry

      // Atomically decrement availableCount if enough stock
      const product = await Product.findOneAndUpdate(
        { _id: productId, availableCount: { $gte: quantity } },
        { $inc: { availableCount: -quantity } },
        { new: true, session }
      );

      if (!product) {
        await session.abortTransaction();
        session.endSession();
        return res.status(409).json({ message: "Out of stock" });
      }

      // create reservation (use schema fields: user, shop, product)
      const [reservation] = await Reservation.create([{
        user: userId,
        shop: product.shop,
        product: product._id,
        quantity,
        expiresAt,
        status: 'pending',
        unread: true
      }], { session });

      await session.commitTransaction();
      session.endSession();

      // socket notify shop + user (best-effort)
      try {
        const io = getIo();
        io.to(`shop:${String(product.shop)}`).emit('reservation.created', { reservation });
        io.to(`user:${String(userId)}`).emit('reservation.created', { reservation });
      } catch (e) {
        console.warn('Socket emit error', e);
      }

      return res.status(201).json({ ok: true, reservation });
    } catch (innerErr) {
      await session.abortTransaction();
      session.endSession();
      throw innerErr;
    }
  } catch (err) {
    console.error('reserveProduct err', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

/**
 * List reservations for a shop
 * GET /api/reservations/shop/:shopId
 */
export const listReservationsForShop = async (req, res) => {
  try {
    const { shopId } = req.params;
    const { status, page = 1, limit = 30 } = req.query;
    const q = { shop: shopId };
    if (status) q.status = status;
    const skip = (page - 1) * limit;

    const list = await Reservation.find({
  ...q,
  status: { $in: ['pending', 'confirmed', 'sold'] }   // only show active/successful ones
})
.populate('product user')
.sort({ createdAt: -1 })
.skip(skip)
.limit(Number(limit));

    return res.json(list);
  } catch (err) {
    console.error('listReservationsForShop err', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

/**
 * Get unread count for shop
 * GET /api/reservations/shop/:shopId/unread-count
 */
export const getUnreadCountForShop = async (req, res) => {
  try {
    const { shopId } = req.params;
    const count = await Reservation.countDocuments({
  shop: shopId,
  unread: true,
  status: { $in: ['pending'] }   // only new reservations
});

    return res.json({ unread: count });
  } catch (err) {
    console.error('getUnreadCountForShop err', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const markReservationRead = async (req, res) => {
  try {
    const { id } = req.params;
    await Reservation.findByIdAndUpdate(id, { unread: false });
    return res.json({ ok: true });
  } catch (err) {
    console.error('markReservationRead err', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const markAllReadForShop = async (req, res) => {
  try {
    const { shopId } = req.params;
    await Reservation.updateMany({ shop: shopId, unread: true }, { $set: { unread: false }});
    return res.json({ ok: true });
  } catch (err) {
    console.error('markAllReadForShop err', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const confirmReservation = async (req, res) => {
  try {
    const { id } = req.params;
    const r = await Reservation.findById(id);
    if (!r) return res.status(404).json({ message: 'Not found' });
    if (r.status !== 'pending') return res.status(400).json({ message: 'Cannot confirm' });

    r.status = 'confirmed';
    r.unread = false;
    r.actedAt = new Date();
    await r.save();

    try {
      const io = getIo();
      io.to(`shop:${r.shop}`).emit('reservation.confirmed', { reservationId: r._id });
      io.to(`user:${r.user}`).emit('reservation.confirmed', { reservationId: r._id });
    } catch (e) {}

    return res.json({ ok: true, reservation: r });
  } catch (err) {
    console.error('confirmReservation err', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const markSold = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { id } = req.params;
    const r = await Reservation.findById(id).session(session);
    if (!r) { await session.abortTransaction(); session.endSession(); return res.status(404).json({ message: 'Not found' }); }
    if (r.status === 'sold') { await session.abortTransaction(); session.endSession(); return res.status(400).json({ message: 'Already sold' }); }

    r.status = 'sold';
    r.unread = false;
    r.actedAt = new Date();
    await r.save({ session });

    await session.commitTransaction();
    session.endSession();

    try {
      const io = getIo();
      io.to(`shop:${r.shop}`).emit('reservation.sold', { reservationId: r._id });
      io.to(`user:${r.user}`).emit('reservation.sold', { reservationId: r._id });
    } catch (e) {}

    return res.json({ ok: true, reservation: r });
  } catch (err) {
    console.error('markSold err', err);
    await session.abortTransaction();
    session.endSession();
    return res.status(500).json({ message: 'Server error' });
  }
};

export const markUnsold = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { id } = req.params;
    const r = await Reservation.findById(id).session(session);
    if (!r) { await session.abortTransaction(); session.endSession(); return res.status(404).json({ message: 'Not found' }); }

    // increment product availableCount back
    await Product.findByIdAndUpdate(r.product, { $inc: { availableCount: r.quantity || 1 } }, { session });

    // delete reservation
    // await Reservation.deleteOne({ _id: r._id }).session(session);

    r.status = 'cancelled';
    await r.save({ session });


    await session.commitTransaction();
    session.endSession();

    try {
      const io = getIo();
      io.to(`shop:${r.shop}`).emit('reservation.unsold', { reservationId: r._id });
      io.to(`user:${r.user}`).emit('reservation.unsold', { reservationId: r._id });
    } catch (e) {}

    return res.json({ ok: true });
  } catch (err) {
    console.error('markUnsold err', err);
    await session.abortTransaction();
    session.endSession();
    return res.status(500).json({ message: 'Server error' });
  }
};

export const listHistoryReservations = async (req, res) => {
  const { shopId } = req.params;
  const { page = 1, limit = 20 } = req.query;
  const skip = (page - 1) * limit;

  try {
    const list = await Reservation.find({
      shop: shopId,
      status: { $in: ['expired', 'cancelled'] }
    })
    .populate('product user')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit));

    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 📊 Get reservation stats for a shop
export const getReservationStatsForShop = async (req, res) => {
  const { shopId } = req.params;

  try {
    // Count reservations by status
    const stats = await Reservation.aggregate([
      { $match: { shop: new mongoose.Types.ObjectId(shopId) } },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 }
        }
      }
    ]);

    // Convert to an object like { pending: 3, confirmed: 2, sold: 5, expired: 4, cancelled: 1 }
    const formatted = stats.reduce((acc, cur) => {
      acc[cur._id] = cur.count;
      return acc;
    }, {});

    // Ensure all statuses are present even if 0
    const allStatuses = ['pending', 'confirmed', 'sold', 'expired', 'cancelled'];
    const result = {};
    allStatuses.forEach(status => {
      result[status] = formatted[status] || 0;
    });

    res.json({ ok: true, stats: result });
  } catch (err) {
    console.error("Error fetching stats:", err);
    res.status(500).json({ error: err.message });
  }
};


