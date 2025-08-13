import { 
  Controller, 
  Get, 
  Post, 
  Delete, 
  Body, 
  Param, 
  Query, 
  Req,
  BadRequestException,
  ParseIntPipe,
  DefaultValuePipe
} from '@nestjs/common';
import { SensorDataService } from './sensor-data.service';
import type { SensorDataCreate, SensorDataFilter } from './sensor-data.service';
import type { Request } from 'express';

@Controller('api/sensors')
export class SensorDataController {
  constructor(private readonly sensorDataService: SensorDataService) {}

  @Post('data')
  async createSensorData(@Body() data: SensorDataCreate) {
    try {
      return await this.sensorDataService.createSensorData(data);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Post('data/bulk')
  async createBulkSensorData(@Body() dataArray: SensorDataCreate[]) {
    try {
      return await this.sensorDataService.createBulkSensorData(dataArray);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get('data')
  async getSensorData(
    @Query('deviceId') deviceId?: string,
    @Query('resourceId') resourceId?: string,
    @Query('sensorType') sensorType?: string,
    @Query('userId') userId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('limit', new DefaultValuePipe(100), ParseIntPipe) limit?: number
  ) {
    try {
      const filter: SensorDataFilter = {};
      
      if (deviceId) filter.deviceId = deviceId;
      if (resourceId) filter.resourceId = resourceId;
      if (sensorType) filter.sensorType = sensorType;
      if (userId) filter.userId = userId;
      if (startDate) filter.startDate = new Date(startDate);
      if (endDate) filter.endDate = new Date(endDate);

      return await this.sensorDataService.getSensorData(filter, limit);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get('data/latest')
  async getLatestSensorData(
    @Query('deviceId') deviceId?: string,
    @Query('sensorType') sensorType?: string
  ) {
    try {
      return await this.sensorDataService.getLatestSensorData(deviceId, sensorType);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get('data/:deviceId/:sensorType/stats')
  async getSensorDataStats(
    @Param('deviceId') deviceId: string,
    @Param('sensorType') sensorType: string,
    @Query('days', new DefaultValuePipe(7), ParseIntPipe) days?: number
  ) {
    try {
      return await this.sensorDataService.getSensorDataStats(deviceId, sensorType, days);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get('data/:deviceId/:sensorType/grouped')
  async getSensorDataGrouped(
    @Param('deviceId') deviceId: string,
    @Param('sensorType') sensorType: string,
    @Query('groupBy') groupBy: 'hour' | 'day' = 'hour',
    @Query('days', new DefaultValuePipe(1), ParseIntPipe) days?: number
  ) {
    try {
      return await this.sensorDataService.getSensorDataGrouped(deviceId, sensorType, groupBy, days);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get('types')
  async getSensorTypes(@Query('deviceId') deviceId?: string) {
    try {
      return await this.sensorDataService.getSensorTypes(deviceId);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get('devices')
  async getDevices() {
    try {
      return await this.sensorDataService.getDevices();
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get('me/data')
  async getMySensorData(
    @Req() req: Request,
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit?: number
  ) {
    const userId = (req as any).userId || 'temp-user';
    try {
      return await this.sensorDataService.getUserSensorData(userId, limit);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Post('data/:id/associate-user')
  async associateUserWithSensorData(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { userId: string }
  ) {
    try {
      return await this.sensorDataService.associateUserWithSensorData(id, body.userId);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Delete('data/:id')
  async deleteSensorData(@Param('id', ParseIntPipe) id: number) {
    try {
      await this.sensorDataService.deleteSensorData(id);
      return { success: true, message: 'Sensor data deleted successfully' };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Delete('data/old/:days')
  async deleteOldSensorData(@Param('days', ParseIntPipe) days: number) {
    try {
      const result = await this.sensorDataService.deleteOldSensorData(days);
      return { 
        success: true, 
        message: `Deleted ${result.count} sensor data records older than ${days} days`,
        deletedCount: result.count
      };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }
}
