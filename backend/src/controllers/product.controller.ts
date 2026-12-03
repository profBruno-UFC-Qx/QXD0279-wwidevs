import { Request, Response } from "express";
import { ProductService } from "../services/product.service";
import { parse } from "../shared/validation";
import { idParamsSchema, productSchema } from "../schemas/product.schema";

export class ProductController {
    private productService = new ProductService();

    list = async (_req: Request, res: Response) => {
        const products = await this.productService.findAll();
        res.status(200).json(products);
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