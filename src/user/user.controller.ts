import { Controller, Get, Post, Delete, Body, Param, Req, BadRequestException } from '@nestjs/common';
import { UserService } from './user.service';
import type { Request } from 'express';

@Controller('api/users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  async createUser(@Body() body: { userId?: string }) {
    try {
      const userId = await this.userService.findOrCreateUser(body.userId);
      return { success: true, userId };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get('me/stats')
  async getMyStats(@Req() req: Request) {
    const userId = (req as any).userId || 'temp-user';
    try {
      return await this.userService.getUserStats(userId);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get(':userId/stats')
  async getUserStats(@Param('userId') userId: string) {
    try {
      return await this.userService.getUserStats(userId);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Post('me/sessions')
  async createSession(
    @Body() body: { type: 'work' | 'break'; duration: number },
    @Req() req: Request
  ) {
    const userId = (req as any).userId || 'temp-user';
    
    if (!body.type || !body.duration) {
      throw new BadRequestException('Type and duration are required');
    }

    if (!['work', 'break'].includes(body.type)) {
      throw new BadRequestException('Type must be "work" or "break"');
    }

    try {
      return await this.userService.createSession(userId, body.type, body.duration);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Post('me/pomodoro-sessions')
  async createPomodoroSession(
    @Body() body: { 
      startTime: string; 
      endTime: string; 
      isCompleted: boolean; 
      pauseCount?: number; 
    },
    @Req() req: Request
  ) {
    const userId = (req as any).userId || 'temp-user';
    
    if (!body.startTime || !body.endTime || body.isCompleted === undefined) {
      throw new BadRequestException('startTime, endTime, and isCompleted are required');
    }

    try {
      return await this.userService.createPomodoroSession(
        userId,
        new Date(body.startTime),
        new Date(body.endTime),
        body.isCompleted,
        body.pauseCount || 0
      );
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get('me/sessions')
  async getMySessions(@Req() req: Request) {
    const userId = (req as any).userId || 'temp-user';
    try {
      return await this.userService.getUserSessions(userId);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get('me/pomodoro-sessions')
  async getMyPomodoroSessions(@Req() req: Request) {
    const userId = (req as any).userId || 'temp-user';
    try {
      return await this.userService.getUserPomodoroSessions(userId);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get(':userId/sessions')
  async getUserSessions(@Param('userId') userId: string) {
    try {
      return await this.userService.getUserSessions(userId);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get(':userId/pomodoro-sessions')
  async getUserPomodoroSessions(@Param('userId') userId: string) {
    try {
      return await this.userService.getUserPomodoroSessions(userId);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get()
  async getAllUsers() {
    try {
      return await this.userService.getAllUsers();
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Delete(':userId')
  async deleteUser(@Param('userId') userId: string) {
    try {
      await this.userService.deleteUser(userId);
      return { success: true, message: 'User deleted successfully' };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }
}
