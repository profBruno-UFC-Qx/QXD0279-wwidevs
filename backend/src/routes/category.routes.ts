import { Router } from "express";
import { CategoryController } from "../controllers/category.controller";
import { authMiddleware } from "../middlewares/auth.middleware";
import { authorizeRoles } from "../middlewares/role.middleware";

const categoryRouter = Router();
const categoryController = new CategoryController();

categoryRouter.get('/', categoryController.list);
categoryRouter.get('/:id', categoryController.getById);
categoryRouter.post('/', authMiddleware, authorizeRoles("ADMIN"), categoryController.create);
categoryRouter.patch('/:id', authMiddleware, authorizeRoles("ADMIN"), categoryController.update);
categoryRouter.delete('/:id', authMiddleware, authorizeRoles("ADMIN"), categoryController.delete);

export { categoryRouter }