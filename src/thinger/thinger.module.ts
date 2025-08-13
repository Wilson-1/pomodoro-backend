import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ThingSpeakService } from './thinger.service';
import { ThingSpeakController } from './thinger.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [
    HttpModule,
    PrismaModule,
  ],
  controllers: [ThingSpeakController],
  providers: [ThingSpeakService],
  exports: [ThingSpeakService],
})
export class ThingSpeakModule {}
