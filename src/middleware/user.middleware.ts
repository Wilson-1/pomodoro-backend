import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { UserService } from '../user/user.service';

@Injectable()
export class UserMiddleware implements NestMiddleware {
  constructor(private userService: UserService) {}

  async use(req: Request, res: Response, next: NextFunction) {
    try {
      let userId = req.cookies?.userId;
      
      // Buscar o crear usuario
      userId = await this.userService.findOrCreateUser(userId);
      
      // Establecer cookie si no existe o es diferente
      if (!req.cookies?.userId || req.cookies.userId !== userId) {
        res.cookie('userId', userId, {
          maxAge: 365 * 24 * 60 * 60 * 1000, // 1 año
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
        });
      }
      
      // Añadir userId al request para usar en controladores
      (req as any).userId = userId;
      
    } catch (error) {
      console.error('Error en UserMiddleware:', error);
    }
    
    next();
  }
}
