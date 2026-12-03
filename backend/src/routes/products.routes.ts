import { Router } from "express";
import { ProductController } from "../controllers/product.controller";

const productRouter = Router();
const productController = new ProductController();


productRouter.get('/', productController.list);
productRouter.get('/:id', productController.getById);
productRouter.post('/', productController.create);
productRouter.patch('/:id', productController.update);
productRouter.delete('/:id', productController.delete);

export { productRouter }

