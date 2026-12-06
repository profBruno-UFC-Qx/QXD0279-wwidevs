import { Request, Response } from "express";
import { ProductService } from "../services/product.service";
import { parse } from "../shared/validation";
import { idParamsSchema, productPaginationSchema, productSchema } from "../schemas/product.schema";

export class ProductController {
    private productService = new ProductService();

    list = async (req: Request, res: Response) => {
        if (
            req.query.page !== undefined ||
            req.query.limit !== undefined ||
            req.query.activeOnly !== undefined ||
            req.query.categoryId !== undefined ||
            req.query.search !== undefined
        ) {
            const { page, limit, activeOnly, categoryId, search } = parse(productPaginationSchema, req.query);
            const result = await this.productService.findPaginated(page, limit, activeOnly, categoryId, search);
            res.status(200).json(result);
        } else {
            const products = await this.productService.findAll();
            res.status(200).json(products);
        }
    }

    getById = async (req: Request, res: Response) => {
        const { id } = parse(idParamsSchema, req.params);
        const product = await this.productService.findById(id);
        res.status(200).json(product);
    }

    create = async (req: Request, res: Response) => {
        const dados  = parse(productSchema, req.body);
        const product = await this.productService.create(dados);
        res.status(201).json(product);
    }

    update = async (req: Request, res: Response) => {
        const { id } = parse(idParamsSchema, req.params);
        const dados = parse(productSchema.partial(), req.body);
        const product = await this.productService.update(id, dados);
        res.status(200).json(product);
    }

    delete = async (req: Request, res: Response) => {
        const { id } = parse(idParamsSchema, req.params);
        await this.productService.delete(id);
        res.status(204).end();
    }
}