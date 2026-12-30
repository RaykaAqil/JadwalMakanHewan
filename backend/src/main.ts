import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

// Muat variabel dari .env (Node built-in, tanpa library tambahan)
try {
  process.loadEnvFile?.();
} catch {
  // Abaikan jika file .env tidak ada (misal pakai env system di production)
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Daftar origin CORS dari environment variable (dipisahkan koma), fallback ke localhost saat dev
  const allowedOrigins = (
    process.env.CORS_ORIGIN || 'http://localhost:5173,http://localhost:4173'
  )
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  app.enableCors({
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'x-app-token'],
  });

  const port = Number(process.env.PORT) || 3001;
  await app.listen(port, '0.0.0.0');
  console.log(`Backend JadwalMakanHewan berjalan di port ${port}`);
}
bootstrap();

