import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}

  async findOrCreateUser(userId?: string): Promise<string> {
    // Temporalmente comentado hasta regenerar Prisma
    // if (userId) {
    //   // Verificar si el usuario existe
    //   const existingUser = await this.prisma.user.findUnique({
    //     where: { id: userId },
    //   });
      
    //   if (existingUser) {
    //     return existingUser.id;
    //   }
    // }
    
    // // Crear nuevo usuario si no existe o no se proporciona ID
    // const newUser = await this.prisma.user.create({
    //   data: {},
    // });
    
    // return newUser.id;
    
    // Generar un ID temporal por ahora
    return userId || 'temp-user-id';
  }

  async getUserStats(userId: string) {
    // Temporalmente comentado hasta regenerar Prisma
    // const user = await this.prisma.user.findUnique({
    //   where: { id: userId },
    //   include: {
    //     pomodoroLogs: {
    //       orderBy: { createdAt: 'desc' },
    //       take: 10,
    //     },
    //     sessions: {
    //       orderBy: { date: 'desc' },
    //       take: 10,
    //     },
    //   },
    // });

    // if (!user) {
    //   throw new Error('Usuario no encontrado');
    // }

    // const pomodorosCompleted = user.pomodoroLogs.filter(log => log.completed > 0).length;
    // const focusTime = user.pomodoroLogs.reduce((acc, log) => acc + log.completed, 0);

    return {
      pomodorosCompleted: 0,
      focusTime: 0,
      sessions: [],
      user: {
        id: userId,
        createdAt: new Date(),
      },
    };
  }
}
