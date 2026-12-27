const http = require('http');
const express = require('express');
const { Server } = require('socket.io');
const cors = require('cors');
const morgan = require('morgan');
const helmet = require('helmet');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
<<<<<<< HEAD
const http = require('http');
const { Server } = require('socket.io');

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*", // Or specify exact frontend URLs for better security
        methods: ["GET", "POST", "PUT", "DELETE"]
    }
});

// Make io accessible in our routers
app.set('io', io);

// Handle Socket.io connections
io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);

    // Clients can join rooms (e.g., 'kitchen', 'cashier')
    socket.on('join_room', (room) => {
        socket.join(room);
        console.log(`Socket ${socket.id} joined room ${room}`);
    });

=======
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']
    }
});
app.set('io', io);

io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);
>>>>>>> fec5016
    socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
    });
});

const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use('/uploads', express.static('uploads')); // Serve uploaded files
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const cookieParser = require('cookie-parser');
const authRoutes = require('./routes/authRoutes');
const menuRoutes = require('./routes/menuRoutes');
const orderRoutes = require('./routes/orderRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const cashierSessionRoutes = require('./routes/cashierSessionRoutes');
const restaurantRoutes = require('./routes/restaurantRoutes');

app.use(cookieParser());

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/menu', menuRoutes);
app.use('/api/v1/orders', orderRoutes);
app.use('/api/v1/payments', paymentRoutes);
app.use('/api/v1/cashier-sessions', cashierSessionRoutes);
app.use('/api/v1/restaurants', restaurantRoutes);

app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        uptime: process.uptime(),
        message: 'POS API is running flawlessly'
    });
});

app.get('/', (req, res) => {
    res.json({ message: 'Welcome to Restaurant POS API v1' });
});

// Database
const { sequelize } = require('./models');

<<<<<<< HEAD
// Sync Database
sequelize.sync({ alter: true }).then(() => {
    console.log('Database synced');
    server.listen(PORT, () => {
        console.log(`Server is running with WebSocket on port ${PORT}`);
=======
// Sync Database and start server when run directly
if (require.main === module) {
    sequelize.sync().then(() => {
        console.log('Database synced');
        server.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    }).catch(err => {
        console.error('Unable to connect to the database:', err);
>>>>>>> fec5016
    });
}

module.exports = { app, server };
