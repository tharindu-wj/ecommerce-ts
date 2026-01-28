import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import connectDB from './db';

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(helmet());


// Request logging middleware
app.use((req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} ${req.url}`);
    next();
});

// IMPORTANT: Webhook route needs raw body for signature verification
// Must be registered BEFORE express.json() middleware
import webhookRoutes from './routes/webhookRoutes';
app.use('/api/webhook', express.raw({ type: 'application/json' }));
app.use('/api', webhookRoutes);

// JSON parsing for all other routes
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
import productRoutes from './routes/productRoutes';
import checkoutRoutes from './routes/checkoutRoutes';

app.use('/api', productRoutes);
app.use('/api', checkoutRoutes);

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
