import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes'; // <-- Import routes
import recordRoutes from './routes/recordRoutes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes); // <-- Mount routes
app.use('/api/records', recordRoutes);

app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'success', message: 'Zorvyn Finance API is up and running!' });
});

app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});