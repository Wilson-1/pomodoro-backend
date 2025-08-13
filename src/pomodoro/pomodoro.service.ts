import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PomodoroService {
    constructor(private prisma: PrismaService) {}

    async recordPomodoro(data: { completed: number; paused: number }, userId?: string) {
        if (!userId) {
            throw new Error('User ID is required');
        }

        return this.prisma.pomodoroLog.create({
            data: {
                completed: data.completed,
                paused: data.paused,
                user: {
                    connect: { id: userId }
                }
            },
        });
    }

    async getStats(userId?: string) {
        const where = userId ? { userId: userId } : {};
        
        const pomodoroLogs = await this.prisma.pomodoroLog.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            take: 10,
        });

        const pomodorosCompleted = pomodoroLogs.filter(log => log.completed > 0).length;
        const focusTime = pomodoroLogs
            .reduce((acc, log) => acc + log.completed, 0);

        return {
            pomodorosCompleted,
            focusTime,
            sessions: pomodoroLogs,
        };
    }

    async getAllPomodoroLogs(userId?: string, limit: number = 50) {
        const where = userId ? { userId } : {};
        
        return this.prisma.pomodoroLog.findMany({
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
    }

    async getPomodoroLogById(id: number) {
        return this.prisma.pomodoroLog.findUnique({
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
    }

    async updatePomodoroLog(id: number, data: { completed?: number; paused?: number }) {
        return this.prisma.pomodoroLog.update({
            where: { id },
            data,
        });
    }

    async deletePomodoroLog(id: number) {
        return this.prisma.pomodoroLog.delete({
            where: { id },
        });
    }

    async getPomodoroAnalytics(userId?: string, days: number = 30) {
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

        const logs = await this.prisma.pomodoroLog.findMany({
            where,
            orderBy: { createdAt: 'asc' },
        });

        const totalSessions = logs.length;
        const completedSessions = logs.filter(log => log.completed > 0).length;
        const totalFocusTime = logs.reduce((acc, log) => acc + log.completed, 0);
        const totalPauseTime = logs.reduce((acc, log) => acc + log.paused, 0);
        const averageFocusTime = totalSessions > 0 ? totalFocusTime / totalSessions : 0;
        const completionRate = totalSessions > 0 ? (completedSessions / totalSessions) * 100 : 0;

        // Agrupar por día
        const dailyStats = logs.reduce((acc, log) => {
            const date = log.createdAt.toISOString().split('T')[0];
            if (!acc[date]) {
                acc[date] = {
                    date,
                    sessions: 0,
                    completed: 0,
                    focusTime: 0,
                    pauseTime: 0,
                };
            }
            acc[date].sessions++;
            if (log.completed > 0) acc[date].completed++;
            acc[date].focusTime += log.completed;
            acc[date].pauseTime += log.paused;
            return acc;
        }, {} as Record<string, any>);

        return {
            period: `${days} days`,
            totalSessions,
            completedSessions,
            totalFocusTime,
            totalPauseTime,
            averageFocusTime: Math.round(averageFocusTime * 100) / 100,
            completionRate: Math.round(completionRate * 100) / 100,
            dailyStats: Object.values(dailyStats),
        };
    }

    async getLeaderboard(limit: number = 10) {
        // Obtener estadísticas por usuario
        const userStats = await this.prisma.user.findMany({
            include: {
                pomodoroLogs: {
                    where: {
                        createdAt: {
                            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // Últimos 30 días
                        },
                    },
                },
                _count: {
                    select: {
                        pomodoroLogs: true,
                    },
                },
            },
            take: limit,
        });

        const leaderboard = userStats
            .map(user => {
                const completedSessions = user.pomodoroLogs.filter(log => log.completed > 0).length;
                const totalFocusTime = user.pomodoroLogs.reduce((acc, log) => acc + log.completed, 0);
                
                return {
                    userId: user.id,
                    userCreatedAt: user.createdAt,
                    totalSessions: user.pomodoroLogs.length,
                    completedSessions,
                    totalFocusTime,
                    score: completedSessions * 10 + Math.floor(totalFocusTime / 60), // Score basado en sesiones completadas y tiempo
                };
            })
            .sort((a, b) => b.score - a.score)
            .slice(0, limit);

        return leaderboard;
    }
}
