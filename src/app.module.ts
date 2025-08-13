import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PomodoroModule } from './pomodoro/pomodoro.module';
import { PrismaModule } from './prisma/prisma.module';
import { UserModule } from './user/user.module';
import { ThingSpeakModule } from './thinger/thinger.module';
import { SensorDataModule } from './sensor/sensor-data.module';
import { SessionModule } from './session/session.module';
import { UserMiddleware } from './middleware/user.middleware';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    PrismaModule, 
    UserModule, 
    PomodoroModule, 
    ThingSpeakModule,
    SensorDataModule,
    SessionModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(UserMiddleware)
      .forRoutes('*'); // Aplicar a todas las rutas
  }
}
