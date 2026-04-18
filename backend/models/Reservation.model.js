// models/Reservation.js
import mongoose from 'mongoose';

const ReservationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  shop: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop', required: true },
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  quantity: { type: Number, default: 1 },
  status: { type: String, enum: ['pending','confirmed','sold','cancelled','expired'], default: 'pending' },
  unread: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, required: true },
  actedAt: { type: Date }
}, { timestamps: true });

ReservationSchema.index({ shop: 1, unread: 1, createdAt: -1 });

const Reservation = mongoose.models.Reservation || mongoose.model('Reservation', ReservationSchema);
export default Reservation;
