import { Request, Response } from "express";
import { CategoryService } from "../services/category.service";
import { parse } from "../shared/validation";
import { idParamsSchema, categorySchema } from "../schemas/category.schema";

export class CategoryController {
    private categoryService = new CategoryService();

    list = async (_req: Request, res: Response) => {
        const categories = await this.categoryService.findAll();
        res.status(200).json(categories);
    };

    getById = async (req: Request, res: Response) => {
        const { id } = parse(idParamsSchema, req.params);
        const category = await this.categoryService.findById(id);
        res.json(category);
    };

    create = async (req: Request, res: Response) => {
        const dados = parse(categorySchema, req.body);
        const category = await this.categoryService.create(dados);
        res.status(201).json(category);
    };

    update = async (req: Request, res: Response) => {
        const { id } = parse(idParamsSchema, req.params);
        const dados = parse(categorySchema.partial(), req.body);
        const category = await this.categoryService.update(id, dados);
        res.status(200).json(category);
    };

    delete = async (req: Request, res: Response) => {
        const { id } = parse(idParamsSchema, req.params);
        await this.categoryService.delete(id);
        res.status(204).end();
    };
}