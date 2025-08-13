import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface SensorDataCreate {
  deviceId: string;
  resourceId: string;
  sensorType: string;
  value: number;
  unit?: string;
  timestamp: Date;
  userId?: string;
}

export interface SensorDataFilter {
  deviceId?: string;
  resourceId?: string;
  sensorType?: string;
  userId?: string;
  startDate?: Date;
  endDate?: Date;
}

@Injectable()
export class SensorDataService {
  private readonly logger = new Logger(SensorDataService.name);

  constructor(private readonly prisma: PrismaService) {}

  async createSensorData(data: SensorDataCreate) {
    try {
      return await this.prisma.sensorData.create({
        data,
      });
    } catch (error) {
      this.logger.error(`Error creating sensor data: ${error.message}`);
      throw error;
    }
  }

  async createBulkSensorData(dataArray: SensorDataCreate[]) {
    try {
      return await this.prisma.sensorData.createMany({
        data: dataArray,
        skipDuplicates: true,
      });
    } catch (error) {
      this.logger.error(`Error creating bulk sensor data: ${error.message}`);
      throw error;
    }
  }

  async getSensorData(filter: SensorDataFilter = {}, limit: number = 100) {
    try {
      const where: any = {};

      if (filter.deviceId) where.deviceId = filter.deviceId;
      if (filter.resourceId) where.resourceId = filter.resourceId;
      if (filter.sensorType) where.sensorType = filter.sensorType;
      if (filter.userId) where.userId = filter.userId;

      if (filter.startDate || filter.endDate) {
        where.timestamp = {};
        if (filter.startDate) where.timestamp.gte = filter.startDate;
        if (filter.endDate) where.timestamp.lte = filter.endDate;
      }

      return await this.prisma.sensorData.findMany({
        where,
        orderBy: { timestamp: 'desc' },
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
      this.logger.error(`Error fetching sensor data: ${error.message}`);
      throw error;
    }
  }

  async getLatestSensorData(deviceId?: string, sensorType?: string) {
    try {
      const where: any = {};
      if (deviceId) where.deviceId = deviceId;
      if (sensorType) where.sensorType = sensorType;

      return await this.prisma.sensorData.findMany({
        where,
        orderBy: { timestamp: 'desc' },
        take: 1,
      });
    } catch (error) {
      this.logger.error(`Error fetching latest sensor data: ${error.message}`);
      throw error;
    }
  }

  async getSensorDataStats(deviceId: string, sensorType: string, days: number = 7) {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const data = await this.prisma.sensorData.findMany({
        where: {
          deviceId,
          sensorType,
          timestamp: {
            gte: startDate,
          },
        },
        orderBy: { timestamp: 'desc' },
      });

      if (data.length === 0) {
        return { min: 0, max: 0, avg: 0, count: 0, latest: null };
      }

      const values = data.map(d => d.value);
      const min = Math.min(...values);
      const max = Math.max(...values);
      const avg = values.reduce((a, b) => a + b, 0) / values.length;

      return {
        min: Math.round(min * 100) / 100,
        max: Math.round(max * 100) / 100,
        avg: Math.round(avg * 100) / 100,
        count: data.length,
        latest: data[0],
        period: `${days} days`,
      };
    } catch (error) {
      this.logger.error(`Error calculating sensor stats: ${error.message}`);
      throw error;
    }
  }

  async getSensorTypes(deviceId?: string) {
    try {
      const where = deviceId ? { deviceId } : {};
      
      const result = await this.prisma.sensorData.findMany({
        where,
        select: {
          sensorType: true,
          unit: true,
        },
        distinct: ['sensorType'],
      });

      return result.map(item => ({
        sensorType: item.sensorType,
        unit: item.unit,
      }));
    } catch (error) {
      this.logger.error(`Error fetching sensor types: ${error.message}`);
      throw error;
    }
  }

  async getDevices() {
    try {
      const result = await this.prisma.sensorData.findMany({
        select: {
          deviceId: true,
        },
        distinct: ['deviceId'],
      });

      return result.map(item => item.deviceId);
    } catch (error) {
      this.logger.error(`Error fetching devices: ${error.message}`);
      throw error;
    }
  }

  async deleteSensorData(id: number) {
    try {
      return await this.prisma.sensorData.delete({
        where: { id },
      });
    } catch (error) {
      this.logger.error(`Error deleting sensor data: ${error.message}`);
      throw error;
    }
  }

  async deleteOldSensorData(days: number = 30) {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - days);

      const result = await this.prisma.sensorData.deleteMany({
        where: {
          timestamp: {
            lt: cutoffDate,
          },
        },
      });

      this.logger.log(`Deleted ${result.count} sensor data records older than ${days} days`);
      return result;
    } catch (error) {
      this.logger.error(`Error deleting old sensor data: ${error.message}`);
      throw error;
    }
  }

  async associateUserWithSensorData(sensorDataId: number, userId: string) {
    try {
      return await this.prisma.sensorData.update({
        where: { id: sensorDataId },
        data: { userId },
      });
    } catch (error) {
      this.logger.error(`Error associating user with sensor data: ${error.message}`);
      throw error;
    }
  }

  async getUserSensorData(userId: string, limit: number = 50) {
    try {
      return await this.prisma.sensorData.findMany({
        where: { userId },
        orderBy: { timestamp: 'desc' },
        take: limit,
      });
    } catch (error) {
      this.logger.error(`Error fetching user sensor data: ${error.message}`);
      throw error;
    }
  }

  // Método para obtener datos de sensores agrupados por hora/día
  async getSensorDataGrouped(
    deviceId: string,
    sensorType: string,
    groupBy: 'hour' | 'day' = 'hour',
    days: number = 1
  ) {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      // Para PostgreSQL, necesitamos usar SQL crudo para GROUP BY con fechas
      const sql = groupBy === 'hour' 
        ? `
          SELECT 
            DATE_TRUNC('hour', timestamp) as period,
            AVG(value) as avg_value,
            MIN(value) as min_value,
            MAX(value) as max_value,
            COUNT(*) as count
          FROM "SensorData"
          WHERE "deviceId" = $1 
            AND "sensorType" = $2 
            AND timestamp >= $3
          GROUP BY DATE_TRUNC('hour', timestamp)
          ORDER BY period DESC
          LIMIT 100
        `
        : `
          SELECT 
            DATE_TRUNC('day', timestamp) as period,
            AVG(value) as avg_value,
            MIN(value) as min_value,
            MAX(value) as max_value,
            COUNT(*) as count
          FROM "SensorData"
          WHERE "deviceId" = $1 
            AND "sensorType" = $2 
            AND timestamp >= $3
          GROUP BY DATE_TRUNC('day', timestamp)
          ORDER BY period DESC
          LIMIT 100
        `;

      const result = await this.prisma.$queryRawUnsafe(sql, deviceId, sensorType, startDate);
      
      return result;
    } catch (error) {
      this.logger.error(`Error fetching grouped sensor data: ${error.message}`);
      throw error;
    }
  }
}
