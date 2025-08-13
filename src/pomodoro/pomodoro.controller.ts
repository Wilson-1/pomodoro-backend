import { Controller, Post, Body, Get, Req, Param, Put, Delete, Query, ParseIntPipe, DefaultValuePipe, BadRequestException } from '@nestjs/common';
import { PomodoroService } from './pomodoro.service';
import type { Request } from 'express';

@Controller('api')
export class PomodoroController {
    constructor(private readonly pomodoroService: PomodoroService) {}

    @Post('setWorkTime')
    async setWorkTime(@Body() data: { completed: number; paused: number }, @Req() req: Request) {
        const userId = (req as any).userId || 'temp-user';
        try {
            return this.pomodoroService.recordPomodoro(data, userId);
        } catch (error) {
            throw new BadRequestException(error.message);
        }
    }

    @Get('stats')
    async getStats(@Req() req: Request) {
        const userId = (req as any).userId || 'temp-user';
        try {
            return this.pomodoroService.getStats(userId);
        } catch (error) {
            throw new BadRequestException(error.message);
        }
    }

    @Get('pomodoro/work-time')
    getWorkTime() {
        return { 
            workTime: 25,
            breakTime: 5
        }; 
    }

    @Get('pomodoro/logs')
    async getAllPomodoroLogs(
        @Req() req: Request,
        @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit?: number
    ) {
        const userId = (req as any).userId || 'temp-user';
        try {
            return this.pomodoroService.getAllPomodoroLogs(userId, limit);
        } catch (error) {
            throw new BadRequestException(error.message);
        }
    }

    @Get('pomodoro/logs/all')
    async getAllPomodoroLogsAdmin(
        @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit?: number
    ) {
        try {
            return this.pomodoroService.getAllPomodoroLogs(undefined, limit);
        } catch (error) {
            throw new BadRequestException(error.message);
        }
    }

    @Get('pomodoro/logs/:id')
    async getPomodoroLogById(@Param('id', ParseIntPipe) id: number) {
        try {
            const log = await this.pomodoroService.getPomodoroLogById(id);
            if (!log) {
                throw new BadRequestException('Pomodoro log not found');
            }
            return log;
        } catch (error) {
            throw new BadRequestException(error.message);
        }
    }

    @Put('pomodoro/logs/:id')
    async updatePomodoroLog(
        @Param('id', ParseIntPipe) id: number,
        @Body() data: { completed?: number; paused?: number }
    ) {
        try {
            return this.pomodoroService.updatePomodoroLog(id, data);
        } catch (error) {
            throw new BadRequestException(error.message);
        }
    }

    @Delete('pomodoro/logs/:id')
    async deletePomodoroLog(@Param('id', ParseIntPipe) id: number) {
        try {
            await this.pomodoroService.deletePomodoroLog(id);
            return { success: true, message: 'Pomodoro log deleted successfully' };
        } catch (error) {
            throw new BadRequestException(error.message);
        }
    }

    @Get('pomodoro/analytics')
    async getPomodoroAnalytics(
        @Req() req: Request,
        @Query('days', new DefaultValuePipe(30), ParseIntPipe) days?: number
    ) {
        const userId = (req as any).userId || 'temp-user';
        try {
            return this.pomodoroService.getPomodoroAnalytics(userId, days);
        } catch (error) {
            throw new BadRequestException(error.message);
        }
    }

    @Get('pomodoro/analytics/all')
    async getPomodoroAnalyticsAll(
        @Query('days', new DefaultValuePipe(30), ParseIntPipe) days?: number
    ) {
        try {
            return this.pomodoroService.getPomodoroAnalytics(undefined, days);
        } catch (error) {
            throw new BadRequestException(error.message);
        }
    }

    @Get('pomodoro/leaderboard')
    async getLeaderboard(
        @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit?: number
    ) {
        try {
            return this.pomodoroService.getLeaderboard(limit);
        } catch (error) {
            throw new BadRequestException(error.message);
        }
    }
}
