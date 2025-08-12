import { Controller, Post, Body, Get, Req } from '@nestjs/common';
import { PomodoroService } from './pomodoro.service';
import type { Request } from 'express';

@Controller('api')
export class PomodoroController {
    constructor(private readonly pomodoroService: PomodoroService) {}

    @Post('setWorkTime')
    async setWorkTime(@Body() data: { completed: number; paused: number }, @Req() req: Request) {
        const userId = (req as any).userId || 'temp-user';
        return this.pomodoroService.recordPomodoro(data, userId);
    }

    @Get('stats')
    async getStats(@Req() req: Request) {
        const userId = (req as any).userId || 'temp-user';
        return this.pomodoroService.getStats(userId);
    }

    @Get('pomodoro/work-time')
    getWorkTime() {
        return { 
            workTime: 25,
            breakTime: 5
        }; 
    }
}
