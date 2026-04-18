// socket.js
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import User from './models/User.model.js';
import Shop from './models/Shop.model.js';

let io = null;

function verifyToken(token) {
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    return payload;
  } catch (e) {
    return null;
  }
}

export function initSocket(server) {
  io = new Server(server, {
    cors: { origin: '*' } // tighten in production
  });

  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.query?.token;
    if (!token) return next(new Error('Authentication error: token missing'));

    const payload = verifyToken(token);
    if (!payload?.id) return next(new Error('Authentication error: invalid token'));

    const user = await User.findById(payload.id).lean();
    if (!user) return next(new Error('Authentication error: user not found'));

    socket.user = user;
    return next();
  });

  io.on('connection', socket => {
    console.log('Socket connected:', socket.id, 'user:', socket.user._id);

    socket.on('join', async ({ shopId }) => {
      try {
        const user = socket.user;
        if (shopId) {
          if (user.role === 'admin' || user.role === 'superadmin') {
            socket.join(`shop:${shopId}`);
            return socket.emit('joined', { room: `shop:${shopId}` });
          }
          const shop = await Shop.findById(shopId).lean();
          if (!shop) return socket.emit('error', { message: 'Shop not found' });
          if (String(shop.owner) === String(user._id) || user.role === 'shopowner') {
            socket.join(`shop:${shopId}`);
            return socket.emit('joined', { room: `shop:${shopId}` });
          }
          return socket.emit('error', { message: 'Forbidden to join shop room' });
        } else {
          socket.join(`user:${user._id}`);
          return socket.emit('joined', { room: `user:${user._id}` });
        }
      } catch (err) {
        console.error('join err', err);
        socket.emit('error', { message: 'Join failed' });
      }
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected', socket.id);
    });
  });

  return io;
}

export function getIo() {
  if (!io) throw new Error('Socket.io not initialized. Call initSocket(server)');
  return io;
}
