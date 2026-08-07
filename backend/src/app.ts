import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import authRoutes from './routes/auth';
import walletRoutes from './routes/wallets';
import webhookRoutes from './routes/webhook';

const app = express();
app.use(cors());
app.use(bodyParser.json());

app.use('/api/auth', authRoutes);
app.use('/api/wallets', walletRoutes);
app.use('/api/webhook', webhookRoutes);

app.get('/api/health', (req,res)=>res.json({ok:true}));

export default app;
