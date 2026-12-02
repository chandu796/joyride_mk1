const express = require('express');
const http = require('http');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
const { Server } = require('socket.io');
const swaggerUi = require('swagger-ui-express');
const fs = require('fs');
const path = require('path');

const { connectDB } = require('./config/db');
const { setupSocket } = require('./socket');
const { notFound, errorHandler } = require('./middleware/errorHandler');

dotenv.config({ path: path.join(__dirname, '../.env') });

const app = express();
const server = http.createServer(app);

// Socket.IO
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});
setupSocket(io);

// Security Middleware
app.use(helmet({
  contentSecurityPolicy: false // Allows map tiles and swagger ui
}));
app.use(cors({
  origin: '*',
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate Limiting for API & Auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many authentication attempts, please try again later.' }
});
app.use('/api/auth', authLimiter);

// Swagger Docs setup
try {
  const swaggerSpec = JSON.parse(fs.readFileSync(path.join(__dirname, '../docs/SWAGGER_SPEC.json'), 'utf8'));
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
} catch (e) {
  // Swagger spec will be loaded when generated
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    app: 'Joyride MK1',
    tagline: 'Ride Together. Stay Together.',
    timestamp: new Date().toISOString()
  });
});

// Mount Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/rides', require('./routes/rides'));
app.use('/api/members', require('./routes/members'));
app.use('/api/locations', require('./routes/locations'));
app.use('/api/chat', require('./routes/chat'));
app.use('/api/emergency', require('./routes/emergency'));
app.use('/api/statuses', require('./routes/statuses'));
app.use('/api/notifications', require('./routes/notifications'));

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5001;

connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`\n======================================================`);
    console.log(`🏎️  JOYRIDE MK1 BACKEND SERVER ACTIVE`);
    console.log(`   Port: ${PORT}`);
    console.log(`   Health: http://localhost:${PORT}/api/health`);
    console.log(`   Swagger: http://localhost:${PORT}/api/docs`);
    console.log(`======================================================\n`);
  });
});
