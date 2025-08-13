import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface CreateSessionDto {
  type: 'work' | 'break';
  duration: number;
  userId: string;
}

export interface CreatePomodoroSessionDto {
  startTime: Date;
  endTime: Date;
  isCompleted: boolean;
  pauseCount?: number;
  userId: string;
}

@Injectable()
export class SessionService {
  private readonly logger = new Logger(SessionService.name);

  constructor(private readonly prisma: PrismaService) {}

  async createSession(data: CreateSessionDto) {
    try {
      return await this.prisma.session.create({
        data,
        include: {
          user: {
            select: {
              id: true,
              createdAt: true,
            },
          },
        },
      });
    } catch (error) {
      this.logger.error(`Error creating session: ${error.message}`);
      throw error;
    }
  }

  async createPomodoroSession(data: CreatePomodoroSessionDto) {
    try {
      return await this.prisma.pomodoroSession.create({
        data: {
          ...data,
          pauseCount: data.pauseCount || 0,
        },
        include: {
          user: {
            select: {
              id: true,
              createdAt: true,
            },
          },
        },
      });
    } catch (error) {
      this.logger.error(`Error creating pomodoro session: ${error.message}`);
      throw error;
    }
  }

  async getSessions(userId?: string, limit: number = 20) {
    try {
      const where = userId ? { userId } : {};
      
      return await this.prisma.session.findMany({
        where,
        orderBy: { date: 'desc' },
        take: limit,
        include: {
          user: {
            select: {
              id: true,
              createdAt: true,
            },
          },
        },
      });
    } catch (error) {
      this.logger.error(`Error fetching sessions: ${error.message}`);
      throw error;
    }
  }

  async getPomodoroSessions(userId?: string, limit: number = 20) {
    try {
      const where = userId ? { userId } : {};
      
      return await this.prisma.pomodoroSession.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: limit,
        include: {
          user: {
            select: {
              id: true,
              createdAt: true,
            },
          },
        },
      });
    } catch (error) {
      this.logger.error(`Error fetching pomodoro sessions: ${error.message}`);
      throw error;
    }
  }

  async getSessionById(id: number) {
    try {
      return await this.prisma.session.findUnique({
        where: { id },
        include: {
          user: {
            select: {
              id: true,
              createdAt: true,
            },
          },
        },
      });
    } catch (error) {
      this.logger.error(`Error fetching session by id: ${error.message}`);
      throw error;
    }
  }

  async getPomodoroSessionById(id: string) {
    try {
      return await this.prisma.pomodoroSession.findUnique({
        where: { id },
        include: {
          user: {
            select: {
              id: true,
              createdAt: true,
            },
          },
        },
      });
    } catch (error) {
      this.logger.error(`Error fetching pomodoro session by id: ${error.message}`);
      throw error;
    }
  }

  async updateSession(id: number, data: { type?: 'work' | 'break'; duration?: number }) {
    try {
      return await this.prisma.session.update({
        where: { id },
        data,
      });
    } catch (error) {
      this.logger.error(`Error updating session: ${error.message}`);
      throw error;
    }
  }

  async updatePomodoroSession(
    id: string, 
    data: { 
      startTime?: Date; 
      endTime?: Date; 
      isCompleted?: boolean; 
      pauseCount?: number; 
    }
  ) {
    try {
      return await this.prisma.pomodoroSession.update({
        where: { id },
        data,
      });
    } catch (error) {
      this.logger.error(`Error updating pomodoro session: ${error.message}`);
      throw error;
    }
  }

  async deleteSession(id: number) {
    try {
      return await this.prisma.session.delete({
        where: { id },
      });
    } catch (error) {
      this.logger.error(`Error deleting session: ${error.message}`);
      throw error;
    }
  }

  async deletePomodoroSession(id: string) {
    try {
      return await this.prisma.pomodoroSession.delete({
        where: { id },
      });
    } catch (error) {
      this.logger.error(`Error deleting pomodoro session: ${error.message}`);
      throw error;
    }
  }

  async getSessionAnalytics(userId?: string, days: number = 30) {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const where: any = {
        date: {
          gte: startDate,
        },
      };

      if (userId) {
        where.userId = userId;
      }

      const sessions = await this.prisma.session.findMany({
        where,
        orderBy: { date: 'asc' },
      });

      const workSessions = sessions.filter(s => s.type === 'work');
      const breakSessions = sessions.filter(s => s.type === 'break');
      
      const totalWorkTime = workSessions.reduce((acc, s) => acc + s.duration, 0);
      const totalBreakTime = breakSessions.reduce((acc, s) => acc + s.duration, 0);
      const averageWorkDuration = workSessions.length > 0 ? totalWorkTime / workSessions.length : 0;
      const averageBreakDuration = breakSessions.length > 0 ? totalBreakTime / breakSessions.length : 0;

      // Agrupar por día
      const dailyStats = sessions.reduce((acc, session) => {
        const date = session.date.toISOString().split('T')[0];
        if (!acc[date]) {
          acc[date] = {
            date,
            workSessions: 0,
            breakSessions: 0,
            workTime: 0,
            breakTime: 0,
          };
        }
        
        if (session.type === 'work') {
          acc[date].workSessions++;
          acc[date].workTime += session.duration;
        } else {
          acc[date].breakSessions++;
          acc[date].breakTime += session.duration;
        }
        
        return acc;
      }, {} as Record<string, any>);

      return {
        period: `${days} days`,
        totalSessions: sessions.length,
        workSessions: workSessions.length,
        breakSessions: breakSessions.length,
        totalWorkTime,
        totalBreakTime,
        averageWorkDuration: Math.round(averageWorkDuration * 100) / 100,
        averageBreakDuration: Math.round(averageBreakDuration * 100) / 100,
        dailyStats: Object.values(dailyStats),
      };
    } catch (error) {
      this.logger.error(`Error getting session analytics: ${error.message}`);
      throw error;
    }
  }

  async getPomodoroSessionAnalytics(userId?: string, days: number = 30) {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const where: any = {
        createdAt: {
          gte: startDate,
        },
      };

      if (userId) {
        where.userId = userId;
      }

      const sessions = await this.prisma.pomodoroSession.findMany({
        where,
        orderBy: { createdAt: 'asc' },
      });

      const completedSessions = sessions.filter(s => s.isCompleted);
      const totalSessions = sessions.length;
      const completionRate = totalSessions > 0 ? (completedSessions.length / totalSessions) * 100 : 0;
      const totalPauses = sessions.reduce((acc, s) => acc + s.pauseCount, 0);
      const averagePauses = totalSessions > 0 ? totalPauses / totalSessions : 0;

      // Calcular duración promedio
      const durations = sessions.map(s => {
        const start = new Date(s.startTime);
        const end = new Date(s.endTime);
        return (end.getTime() - start.getTime()) / (1000 * 60); // en minutos
      });

      const averageDuration = durations.length > 0 ? durations.reduce((a, b) => a + b, 0) / durations.length : 0;

      return {
        period: `${days} days`,
        totalSessions,
        completedSessions: completedSessions.length,
        completionRate: Math.round(completionRate * 100) / 100,
        totalPauses,
        averagePauses: Math.round(averagePauses * 100) / 100,
        averageDuration: Math.round(averageDuration * 100) / 100,
      };
    } catch (error) {
      this.logger.error(`Error getting pomodoro session analytics: ${error.message}`);
      throw error;
    }
  }
}
