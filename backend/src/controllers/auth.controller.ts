import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { parse } from '../shared/validation';
import { loginSchema, registerSchema } from '../schemas/auth.schema';

export class AuthController {
  private authService = new AuthService();

  register = async (req: Request, res: Response): Promise<Response> => {
    const dados = parse(registerSchema, req.body);
    const user = await this.authService.register(dados);
    return res.status(201).json(user);
  };

  login = async (req: Request, res: Response): Promise<Response> => {
    const dados = parse(loginSchema, req.body);
    const result = await this.authService.login(dados);
    return res.status(200).json(result);
  };
}