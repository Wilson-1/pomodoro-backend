import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { PrismaService } from '../prisma/prisma.service';
import { Cron, CronExpression } from '@nestjs/schedule';
import { firstValueFrom } from 'rxjs';

export interface ThingSpeakResponse {
  channel: {
    id: number;
    name: string;
    latitude: string;
    longitude: string;
    field1: string;
    field2: string;
    field3: string;
    field4: string;
    field5: string;
    field6: string;
    field7: string;
    field8: string;
    created_at: string;
    updated_at: string;
    last_entry_id: number;
  };
  feeds: Array<{
    created_at: string;
    entry_id: number;
    field1?: string;
    field2?: string;
    field3?: string;
    field4?: string;
    field5?: string;
    field6?: string;
    field7?: string;
    field8?: string;
  }>;
}

export interface ThingSpeakFeed {
  created_at: string;
  entry_id: number;
  field1?: string;
  field2?: string;
  field3?: string;
  field4?: string;
  field5?: string;
  field6?: string;
  field7?: string;
  field8?: string;
}

@Injectable()
export class ThingSpeakService {
  private readonly logger = new Logger(ThingSpeakService.name);
  private readonly baseUrl = 'https://api.thingspeak.com';
  
  // Credenciales configuradas para ThingSpeak
  private readonly channelId: string;
  private readonly writeApiKey: string;
  private readonly readApiKey: string;
  
  constructor(
    private readonly httpService: HttpService,
    private readonly prisma: PrismaService,
  ) {
    this.channelId = process.env.THINGSPEAK_CHANNEL_ID || '3030125';
    this.writeApiKey = process.env.THINGSPEAK_WRITE_API_KEY || 'VJITBC3XK85LHRBT';
    this.readApiKey = process.env.THINGSPEAK_READ_API_KEY || 'Q5VEE7SDJJW00Q72';
  }

  async fetchChannelData(results: number = 100): Promise<ThingSpeakResponse> {
    try {
      const url = `${this.baseUrl}/channels/${this.channelId}/feeds.json`;
      const params = {
        api_key: this.readApiKey,
        results: results.toString()
      };

      this.logger.log(`Fetching ThingSpeak data from channel ${this.channelId}`);

      const response = await firstValueFrom(
        this.httpService.get<ThingSpeakResponse>(url, { params })
      );

      return response.data;
    } catch (error) {
      this.logger.error(`Error fetching ThingSpeak data: ${error.message}`);
      throw error;
    }
  }

  async getLastEntry(): Promise<ThingSpeakFeed | null> {
    try {
      const url = `${this.baseUrl}/channels/${this.channelId}/feeds/last.json`;
      const params = {
        api_key: this.readApiKey
      };

      const response = await firstValueFrom(
        this.httpService.get<ThingSpeakFeed>(url, { params })
      );

      return response.data;
    } catch (error) {
      this.logger.error(`Error fetching last entry: ${error.message}`);
      return null;
    }
  }

  async getChannelInfo() {
    try {
      const url = `${this.baseUrl}/channels/${this.channelId}.json`;
      const params = {
        api_key: this.readApiKey
      };

      const response = await firstValueFrom(
        this.httpService.get(url, { params })
      );

      return response.data;
    } catch (error) {
      this.logger.error(`Error fetching channel info: ${error.message}`);
      throw error;
    }
  }

  async saveSensorData() {
    try {
      const data = await this.fetchChannelData(50); // Últimos 50 registros
      
      let recordsProcessed = 0;
      
      for (const feed of data.feeds) {
        // Procesar cada campo que tenga datos
        for (let i = 1; i <= 8; i++) {
          const fieldKey = `field${i}` as keyof ThingSpeakFeed;
          const fieldValue = feed[fieldKey];
          
          if (fieldValue !== null && fieldValue !== undefined && fieldValue !== '') {
            const fieldName = String(data.channel[`field${i}` as keyof typeof data.channel] || `Field ${i}`);
            
            // Verificar si ya existe este registro para evitar duplicados
            const existingRecord = await this.prisma.sensorData.findFirst({
              where: {
                deviceId: this.channelId,
                resourceId: `field${i}`,
                timestamp: new Date(feed.created_at),
              },
            });

            if (!existingRecord) {
              await this.prisma.sensorData.create({
                data: {
                  deviceId: this.channelId,
                  resourceId: `field${i}`,
                  sensorType: fieldName,
                  value: parseFloat(String(fieldValue)),
                  timestamp: new Date(feed.created_at),
                },
              });
              recordsProcessed++;
            }
          }
        }
      }

      this.logger.log(`Saved ${recordsProcessed} new sensor readings from ThingSpeak channel ${this.channelId}`);
      return { success: true, recordsProcessed };
    } catch (error) {
      this.logger.error(`Error saving sensor data: ${error.message}`);
      throw error;
    }
  }

  async writeToChannel(fieldData: Record<string, number>) {
    try {
      const url = `${this.baseUrl}/update.json`;
      
      const data = {
        api_key: this.writeApiKey,
        ...fieldData
      };

      const response = await firstValueFrom(
        this.httpService.post(url, data)
      );

      this.logger.log(`Data written to ThingSpeak channel ${this.channelId}`);
      return response.data;
    } catch (error) {
      this.logger.error(`Error writing to ThingSpeak: ${error.message}`);
      throw error;
    }
  }

  // Tarea programada para obtener datos cada 10 minutos
  @Cron(CronExpression.EVERY_10_MINUTES)
  async handleScheduledDataFetch() {
    try {
      this.logger.log(`Starting scheduled fetch from ThingSpeak channel ${this.channelId}`);
      const result = await this.saveSensorData();
      this.logger.log(`Scheduled ThingSpeak data fetch completed successfully. Records processed: ${result.recordsProcessed}`);
    } catch (error) {
      this.logger.error('Scheduled ThingSpeak data fetch failed', error);
    }
  }

  async getLatestSensorData(sensorType?: string) {
    try {
      const where: any = { deviceId: this.channelId };
      
      if (sensorType) {
        where.sensorType = sensorType;
      }

      return this.prisma.sensorData.findMany({
        where,
        orderBy: { timestamp: 'desc' },
        take: 50,
      });
    } catch (error) {
      this.logger.error(`Error fetching latest sensor data: ${error.message}`);
      return [];
    }
  }

  async getSensorStats(sensorType: string) {
    try {
      const data = await this.prisma.sensorData.findMany({
        where: { deviceId: this.channelId, sensorType },
        orderBy: { timestamp: 'desc' },
        take: 100,
      });

      if (data.length === 0) {
        return { min: 0, max: 0, avg: 0, count: 0 };
      }

      const values = data.map(d => d.value);
      const min = Math.min(...values);
      const max = Math.max(...values);
      const avg = values.reduce((a, b) => a + b, 0) / values.length;

      return { 
        min: Math.round(min * 100) / 100, 
        max: Math.round(max * 100) / 100, 
        avg: Math.round(avg * 100) / 100, 
        count: data.length 
      };
    } catch (error) {
      this.logger.error(`Error getting sensor stats: ${error.message}`);
      return { min: 0, max: 0, avg: 0, count: 0 };
    }
  }

  // Método para verificar la configuración
  getConfiguration() {
    return {
      channelId: this.channelId,
      hasWriteApiKey: !!this.writeApiKey,
      hasReadApiKey: !!this.readApiKey,
      baseUrl: this.baseUrl
    };
  }

  // Método para verificar la conexión
  async testConnection() {
    try {
      this.logger.log(`Testing connection to ThingSpeak channel: ${this.channelId}`);
      const channelInfo = await this.getChannelInfo();
      const lastEntry = await this.getLastEntry();
      
      this.logger.log(`✅ Connection successful! Channel ${this.channelId} is accessible`);
      
      return {
        success: true,
        message: `Successfully connected to ThingSpeak channel ${this.channelId}`,
        channelInfo,
        lastEntry,
        configuration: this.getConfiguration(),
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      this.logger.error(`❌ Connection failed: ${error.message}`);
      return {
        success: false,
        message: `Failed to connect to ThingSpeak: ${error.message}`,
        configuration: this.getConfiguration(),
        timestamp: new Date().toISOString(),
        error: error.response?.data || error.message
      };
    }
  }

  // Método para probar la escritura de datos
  async testWrite(testData: Record<string, number> = { field1: Math.random() * 100 }) {
    try {
      this.logger.log(`Testing write to ThingSpeak channel: ${this.channelId}`);
      const result = await this.writeToChannel(testData);
      
      this.logger.log(`✅ Write test successful!`);
      
      return {
        success: true,
        message: `Successfully wrote test data to channel ${this.channelId}`,
        entryId: result,
        testData,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      this.logger.error(`❌ Write test failed: ${error.message}`);
      return {
        success: false,
        message: `Failed to write to ThingSpeak: ${error.message}`,
        error: error.response?.data || error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  // Método para obtener datos de un campo específico
  async getFieldData(fieldNumber: number, results: number = 100) {
    try {
      const url = `${this.baseUrl}/channels/${this.channelId}/fields/${fieldNumber}.json`;
      const params = {
        api_key: this.readApiKey,
        results: results.toString()
      };

      const response = await firstValueFrom(
        this.httpService.get(url, { params })
      );

      return response.data;
    } catch (error) {
      this.logger.error(`Error fetching field ${fieldNumber} data: ${error.message}`);
      throw error;
    }
  }
}
