import { Controller, Get, Post, Query, Param, Body } from '@nestjs/common';
import { ThingSpeakService } from './thinger.service';

@Controller('api/thingspeak')
export class ThingSpeakController {
  constructor(private readonly thingSpeakService: ThingSpeakService) {}

  @Post('fetch')
  async fetchChannelData(
    @Body() body: {
      results?: number;
    }
  ) {
    return this.thingSpeakService.saveSensorData();
  }

  @Post('write')
  async writeToChannel(
    @Body() fieldData: Record<string, number>
  ) {
    return this.thingSpeakService.writeToChannel(fieldData);
  }

  @Get('data')
  async getSensorData(
    @Query('sensorType') sensorType?: string,
  ) {
    return this.thingSpeakService.getLatestSensorData(sensorType);
  }

  @Get('stats/:sensorType')
  async getSensorStats(
    @Param('sensorType') sensorType: string,
  ) {
    return this.thingSpeakService.getSensorStats(sensorType);
  }

  @Get('latest')
  async getLatestData() {
    const data = await this.thingSpeakService.getLatestSensorData();
    
    // Agrupar por tipo de sensor y obtener el más reciente de cada uno
    const latestBySensorType = data.reduce((acc, item) => {
      if (!acc[item.sensorType] || new Date(item.timestamp) > new Date(acc[item.sensorType].timestamp)) {
        acc[item.sensorType] = item;
      }
      return acc;
    }, {} as Record<string, any>);

    return Object.values(latestBySensorType);
  }

  @Get('channel')
  async getChannelInfo() {
    return this.thingSpeakService.getChannelInfo();
  }

  @Get('last-entry')
  async getLastEntry() {
    return this.thingSpeakService.getLastEntry();
  }

  @Get('field/:fieldNumber')
  async getFieldData(
    @Param('fieldNumber') fieldNumber: string,
    @Query('results') results: string = '100'
  ) {
    return this.thingSpeakService.getFieldData(parseInt(fieldNumber), parseInt(results));
  }

  @Get('config')
  getConfiguration() {
    return this.thingSpeakService.getConfiguration();
  }

  @Get('test')
  async testConnection() {
    return this.thingSpeakService.testConnection();
  }

  @Post('test/write')
  async testWrite(
    @Body() testData?: Record<string, number>
  ) {
    return this.thingSpeakService.testWrite(testData);
  }

  @Get('raw/:results')
  async getRawChannelData(
    @Param('results') results: string = '100'
  ) {
    return this.thingSpeakService.fetchChannelData(parseInt(results));
  }

  @Get('raw')
  async getRawChannelDataDefault() {
    return this.thingSpeakService.fetchChannelData(100);
  }
}
