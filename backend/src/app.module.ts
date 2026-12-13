import { Module } from '@nestjs/common';
import { JadwalModule } from './jadwal/jadwal.module';
import { PrismaModule } from './prisma/prisma.module';
import { AiModule } from './ai/ai.module';

@Module({
  imports: [PrismaModule, JadwalModule, AiModule],
})
export class AppModule {}

