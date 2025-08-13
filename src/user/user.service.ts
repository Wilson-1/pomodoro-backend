import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}

  async findOrCreateUser(userId?: string): Promise<string> {
    if (userId) {
      // Verificar si el usuario existe
      const existingUser = await this.prisma.user.findUnique({
        where: { id: userId },
      });
      
      if (existingUser) {
        return existingUser.id;
      }
    }
    
    // Crear nuevo usuario si no existe o no se proporciona ID
    const newUser = await this.prisma.user.create({
      data: {},
    });
    
    return newUser.id;
  }

  async getUserStats(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        pomodoroLogs: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        sessions: {
          orderBy: { date: 'desc' },
          take: 10,
        },
        pomodoroSessions: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        sensorData: {
          orderBy: { timestamp: 'desc' },
          take: 5,
        },
      },
    });

    if (!user) {
      throw new Error('Usuario no encontrado');
    }

    const pomodorosCompleted = user.pomodoroLogs.filter(log => log.completed > 0).length;
    const focusTime = user.pomodoroLogs.reduce((acc, log) => acc + log.completed, 0);
    const sessionsCompleted = user.pomodoroSessions.filter(session => session.isCompleted).length;

    return {
      pomodorosCompleted,
      focusTime,
      sessionsCompleted,
      sessions: user.sessions,
      pomodoroSessions: user.pomodoroSessions,
      recentSensorData: user.sensorData,
      user: {
        id: user.id,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    };
  }

  async createSession(userId: string, type: 'work' | 'break', duration: number) {
    return this.prisma.session.create({
      data: {
        type,
        duration,
        userId,
      },
    });
  }

  async createPomodoroSession(userId: string, startTime: Date, endTime: Date, isCompleted: boolean, pauseCount: number = 0) {
    return this.prisma.pomodoroSession.create({
      data: {
        startTime,
        endTime,
        isCompleted,
        pauseCount,
        userId,
      },
    });
  }

  async getUserPomodoroSessions(userId: string, limit: number = 20) {
    return this.prisma.pomodoroSession.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  async getUserSessions(userId: string, limit: number = 20) {
    return this.prisma.session.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
      take: limit,
    });
  }

  async getAllUsers() {
    return this.prisma.user.findMany({
      include: {
        _count: {
          select: {
            pomodoroLogs: true,
            sessions: true,
            pomodoroSessions: true,
            sensorData: true,
          },
        },
      },
    });
  }

  async deleteUser(userId: string) {
    return this.prisma.user.delete({
      where: { id: userId },
    });
  }
}
