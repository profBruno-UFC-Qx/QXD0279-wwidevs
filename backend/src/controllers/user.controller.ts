import { Request, Response } from "express";
import { UserService } from "../services/user.service";
import { parse } from "../shared/validation";
import {
    createUserSchema,
    updateOwnProfileSchema,
    updateUserSchema,
    userIdParamsSchema,
} from "../schemas/user.schema";

export class UserController {
    private userService = new UserService();

    list = async (_req: Request, res: Response) => {
        const users = await this.userService.findAll();
        res.status(200).json(users);
    };

    getById = async (req: Request, res: Response) => {
        const { id } = parse(userIdParamsSchema, req.params);
        const user = await this.userService.findById(id);
        res.status(200).json(user);
    };

    getMe = async (req: Request, res: Response) => {
        const user = await this.userService.findById(req.user!.id);
        res.status(200).json(user);
    };

    updateMe = async (req: Request, res: Response) => {
        const data = parse(updateOwnProfileSchema, req.body);
        const user = await this.userService.updateOwnProfile(req.user!.id, data);
        res.status(200).json(user);
    };

    create = async (req: Request, res: Response) => {
        const data = parse(createUserSchema, req.body);
        const user = await this.userService.create(data);
        res.status(201).json(user);
    };

    update = async (req: Request, res: Response) => {
        const { id } = parse(userIdParamsSchema, req.params);
        const data = parse(updateUserSchema, req.body);
        const user = await this.userService.update(id, data);
        res.status(200).json(user);
    };

    delete = async (req: Request, res: Response) => {
        const { id } = parse(userIdParamsSchema, req.params);
        await this.userService.delete(id);
        res.status(204).end();
    };
}