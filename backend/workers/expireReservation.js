// workers/expireReservations.js
import cron from 'node-cron';
import mongoose from 'mongoose';
import Reservation from '../models/Reservation.model.js';
import Product from '../models/Product.model.js';
import { getIo } from '../socket.js';

const BATCH_SIZE = 50;      // process up to 50 candidates each run
const PAUSE_MS = 30;       // small pause between items to yield to event loop

async function pause(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function expireReservationsTask() {
  const now = new Date();

  try {
    // find up to BATCH_SIZE candidate reservation ids that are past expiry and still active
    const candidates = await Reservation.find({
      status: { $in: ['pending', 'confirmed'] },
      expiresAt: { $lte: now }
    })
      .select('_id')
      .limit(BATCH_SIZE)
      .lean();

    if (!candidates.length) return;

    // For each candidate, attempt to claim + process. We avoid a long transaction that might block.
    for (const cand of candidates) {
      try {
        // Atomically claim this reservation as expired only if it's still pending/confirmed.
        // Using session is optional here — single-document atomic update is sufficient for claiming.
        const claimed = await Reservation.findOneAndUpdate(
          { _id: cand._id, status: { $in: ['pending', 'confirmed'] } },
          { $set: { status: 'expired', actedAt: new Date() } },
          { new: true }
        );

        if (!claimed) {
          // somebody else processed it already — skip
          continue;
        }

        const qty = claimed.quantity || 1;

        // increment product availableCount once
        await Product.findByIdAndUpdate(claimed.product, { $inc: { availableCount: qty } });

        // emit socket events (best-effort)
        try {
          const io = getIo();
          io.to(`shop:${claimed.shop}`).emit('reservation.expired', { reservationId: claimed._id });
          io.to(`user:${claimed.user}`).emit('reservation.expired', { reservationId: claimed._id });
        } catch (sockErr) {
          console.warn('Socket emit failed for expired reservation', claimed._id, sockErr?.message || sockErr);
        }

        console.log(`Expired reservation ${claimed._id} => product ${String(claimed.product)} +${qty}`);

        // small pause so event loop can service other events
        await pause(PAUSE_MS);
      } catch (innerErr) {
        console.error('Error processing reservation', cand._id, innerErr);
      }
    }
  } catch (err) {
    console.error('expireReservationsTask top-level error', err);
  }
}

function start() {
  // run once at startup
  expireReservationsTask().catch(err => console.error('expireReservationsTask startup error', err));

  // schedule every minute - keep callback short
  cron.schedule('* * * * *', () => {
    expireReservationsTask().catch(err => console.error('expireReservationsTask schedule error', err));
  });

  console.log('Reservation expiry worker scheduled (every minute) [improved non-blocking]');
}

// allow running this file directly: `node workers/expireReservations.js`
if (process.argv[1] && process.argv[1].endsWith('expireReservations.js')) {
  // If running as standalone process, ensure DB connection is established by server.
  // You may need to import/connect DB here if running worker standalone.
  start();
}

export default { start, expireReservationsTask };
