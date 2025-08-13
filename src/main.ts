import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import cookieParser from 'cookie-parser';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Configurar CORS para el frontend
  app.enableCors({
    origin: [
      'http://localhost:3000',  // Frontend en desarrollo
      'http://localhost:5173',  // Vite dev server
      'http://127.0.0.1:3000',
      'http://127.0.0.1:5173'
    ],
    credentials: true, // Permite cookies
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Cookie'],
  });
  
  // Habilitar cookies
  app.use(cookieParser());
  
  const port = process.env.PORT || 3001;
  await app.listen(port);
  console.log(`🚀 Backend ejecutándose en: http://localhost:${port}`);
  console.log(`📊 API Endpoints disponibles en: http://localhost:${port}/api`);
}
bootstrap();
