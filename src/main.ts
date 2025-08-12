import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: true, // Permite todos los orígenes
    credentials: true, // Permite cookies
  });
  // app.use(cookieParser()); // Temporalmente comentado hasta instalar cookie-parser
  await app.listen(3001);
}
bootstrap();
