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
}
