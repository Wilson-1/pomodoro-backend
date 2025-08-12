import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ScheduleModule } from '@nestjs/schedule';
import { ThingSpeakService } from './thinger.service';
import { ThingSpeakController } from './thinger.controller';

@Module({
  imports: [
    HttpModule,
    ScheduleModule.forRoot(), // Para las tareas programadas
  ],
  controllers: [ThingSpeakController],
  providers: [ThingSpeakService],
  exports: [ThingSpeakService],
})
export class ThingSpeakModule {}
