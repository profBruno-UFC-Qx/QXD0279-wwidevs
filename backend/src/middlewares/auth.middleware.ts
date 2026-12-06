import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { AppDataSource } from "../database/data-source";
import { User } from "../models/User";

interface TokenPayload {
  id: number;
  role: 'CUSTOMER' | 'EMPLOYEE' | 'ADMIN';
  iat: number;
  exp: number;
}

export async function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ message: 'Token não fornecido.' });
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return res.status(401).json({ message: 'Token mal formatado.' });
  }

  const [, token] = parts;

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return res.status(500).json({ message: 'JWT_SECRET não configurado.' });
  }

  let decoded: TokenPayload;
  try {
    decoded = jwt.verify(token, secret) as TokenPayload;
  } catch {
    return res.status(401).json({ message: 'Token inválido ou expirado.' });
  }

  const user = await AppDataSource.getRepository(User).findOne({
    where: { id: decoded.id },
    select: { id: true, role: true },
  });

  if (!user) {
    return res.status(401).json({ message: 'Usuário não encontrado.' });
  }

  req.user = {
    id: user.id,
    role: user.role,
  };

  return next();
}