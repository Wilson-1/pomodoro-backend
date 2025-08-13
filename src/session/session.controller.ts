import { 
  Controller, 
  Get, 
  Post, 
  Put, 
  Delete, 
  Body, 
  Param, 
  Query, 
  Req,
  BadRequestException,
  ParseIntPipe,
  DefaultValuePipe
} from '@nestjs/common';
import { SessionService } from './session.service';
import type { CreateSessionDto, CreatePomodoroSessionDto } from './session.service';
import type { Request } from 'express';

@Controller('api/sessions')
export class SessionController {
  constructor(private readonly sessionService: SessionService) {}

  @Post()
  async createSession(@Body() data: Omit<CreateSessionDto, 'userId'>, @Req() req: Request) {
    const userId = (req as any).userId || 'temp-user';
    
    if (!data.type || !data.duration) {
      throw new BadRequestException('Type and duration are required');
    }

    if (!['work', 'break'].includes(data.type)) {
      throw new BadRequestException('Type must be "work" or "break"');
    }

    try {
      return await this.sessionService.createSession({ ...data, userId });
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Post('pomodoro')
  async createPomodoroSession(
    @Body() data: { 
      startTime: string; 
      endTime: string; 
      isCompleted: boolean; 
      pauseCount?: number; 
    },
    @Req() req: Request
  ) {
    const userId = (req as any).userId || 'temp-user';
    
    if (!data.startTime || !data.endTime || data.isCompleted === undefined) {
      throw new BadRequestException('startTime, endTime, and isCompleted are required');
    }

    try {
      const pomodoroSessionData: CreatePomodoroSessionDto = {
        startTime: new Date(data.startTime),
        endTime: new Date(data.endTime),
        isCompleted: data.isCompleted,
        pauseCount: data.pauseCount || 0,
        userId,
      };

      return await this.sessionService.createPomodoroSession(pomodoroSessionData);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get()
  async getSessions(
    @Query('userId') userId?: string,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit?: number,
    @Req() req?: Request
  ) {
    try {
      const userIdToUse = userId || (req as any)?.userId || 'temp-user';
      return await this.sessionService.getSessions(userIdToUse, limit);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get('pomodoro')
  async getPomodoroSessions(
    @Query('userId') userId?: string,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit?: number,
    @Req() req?: Request
  ) {
    try {
      const userIdToUse = userId || (req as any)?.userId || 'temp-user';
      return await this.sessionService.getPomodoroSessions(userIdToUse, limit);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get('all')
  async getAllSessions(
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit?: number
  ) {
    try {
      return await this.sessionService.getSessions(undefined, limit);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get('pomodoro/all')
  async getAllPomodoroSessions(
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit?: number
  ) {
    try {
      return await this.sessionService.getPomodoroSessions(undefined, limit);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get('analytics')
  async getSessionAnalytics(
    @Query('days', new DefaultValuePipe(30), ParseIntPipe) days?: number,
    @Req() req?: Request
  ) {
    const userId = (req as any)?.userId || 'temp-user';
    try {
      return await this.sessionService.getSessionAnalytics(userId, days);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get('pomodoro/analytics')
  async getPomodoroSessionAnalytics(
    @Query('days', new DefaultValuePipe(30), ParseIntPipe) days?: number,
    @Req() req?: Request
  ) {
    const userId = (req as any)?.userId || 'temp-user';
    try {
      return await this.sessionService.getPomodoroSessionAnalytics(userId, days);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get('analytics/all')
  async getAllSessionAnalytics(
    @Query('days', new DefaultValuePipe(30), ParseIntPipe) days?: number
  ) {
    try {
      return await this.sessionService.getSessionAnalytics(undefined, days);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get('pomodoro/analytics/all')
  async getAllPomodoroSessionAnalytics(
    @Query('days', new DefaultValuePipe(30), ParseIntPipe) days?: number
  ) {
    try {
      return await this.sessionService.getPomodoroSessionAnalytics(undefined, days);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get(':id')
  async getSessionById(@Param('id', ParseIntPipe) id: number) {
    try {
      const session = await this.sessionService.getSessionById(id);
      if (!session) {
        throw new BadRequestException('Session not found');
      }
      return session;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get('pomodoro/:id')
  async getPomodoroSessionById(@Param('id') id: string) {
    try {
      const session = await this.sessionService.getPomodoroSessionById(id);
      if (!session) {
        throw new BadRequestException('Pomodoro session not found');
      }
      return session;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Put(':id')
  async updateSession(
    @Param('id', ParseIntPipe) id: number,
    @Body() data: { type?: 'work' | 'break'; duration?: number }
  ) {
    try {
      return await this.sessionService.updateSession(id, data);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Put('pomodoro/:id')
  async updatePomodoroSession(
    @Param('id') id: string,
    @Body() data: { 
      startTime?: string; 
      endTime?: string; 
      isCompleted?: boolean; 
      pauseCount?: number; 
    }
  ) {
    try {
      const updateData: any = {};
      if (data.startTime) updateData.startTime = new Date(data.startTime);
      if (data.endTime) updateData.endTime = new Date(data.endTime);
      if (data.isCompleted !== undefined) updateData.isCompleted = data.isCompleted;
      if (data.pauseCount !== undefined) updateData.pauseCount = data.pauseCount;

      return await this.sessionService.updatePomodoroSession(id, updateData);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Delete(':id')
  async deleteSession(@Param('id', ParseIntPipe) id: number) {
    try {
      await this.sessionService.deleteSession(id);
      return { success: true, message: 'Session deleted successfully' };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Delete('pomodoro/:id')
  async deletePomodoroSession(@Param('id') id: string) {
    try {
      await this.sessionService.deletePomodoroSession(id);
      return { success: true, message: 'Pomodoro session deleted successfully' };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }
}
