import { authRouter } from './routes/auth.routes';
import express from 'express';
import cors from 'cors';
import { notFound } from './middlewares/not-found.middleware';
import { errorHandler } from './middlewares/error-handler.middleware';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
    res.json({ status: 'OK', message: 'Server is running' });
});

app.use('/auth', authRouter);

app.use(notFound);
app.use(errorHandler);


export { app };