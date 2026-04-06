const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const helmet = require('helmet');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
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

// Sync Database
sequelize.sync({ alter: true }).then(() => {
    console.log('Database synced');
    server.listen(PORT, () => {
        console.log(`Server is running with WebSocket on port ${PORT}`);
    });
}).catch(err => {
    console.error('Unable to connect to the database:', err);
});
