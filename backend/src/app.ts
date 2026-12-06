import { authRouter } from './routes/auth.routes';
import { categoryRouter } from './routes/category.routes';
import { productRouter } from './routes/products.routes';
import { orderRouter } from './routes/order.routes';
<<<<<<< HEAD
=======
import { userRouter } from './routes/user.routes';
>>>>>>> telas_admin
import express from 'express';
import cors from 'cors';
import { notFound } from './middlewares/not-found.middleware';
import { errorHandler } from './middlewares/error-handler.middleware';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/auth', authRouter);
app.use('/categories', categoryRouter);
app.use('/products', productRouter);
app.use('/orders', orderRouter);
<<<<<<< HEAD
=======
app.use('/users', userRouter);
>>>>>>> telas_admin

app.use(notFound);
app.use(errorHandler);


export { app };