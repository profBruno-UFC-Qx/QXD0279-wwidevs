import { Router } from "express";
import { ProductController } from "../controllers/product.controller";
import { authMiddleware } from "../middlewares/auth.middleware";
import { authorizeRoles } from "../middlewares/role.middleware";

const productRouter = Router();
const productController = new ProductController();


productRouter.get('/', productController.list);
productRouter.get('/:id', productController.getById);
productRouter.post('/', authMiddleware, authorizeRoles("ADMIN"), productController.create);
productRouter.patch('/:id', authMiddleware, authorizeRoles("ADMIN"), productController.update);
productRouter.delete('/:id', authMiddleware, authorizeRoles("ADMIN"), productController.delete);

export { productRouter }

