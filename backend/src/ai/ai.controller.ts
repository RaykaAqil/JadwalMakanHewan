import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { AiAuthGuard } from './ai-auth.guard';
import { AiService } from './ai.service';
import { ParseJadwalDto } from './dto/parse-jadwal.dto';

@Controller('ai')
@UseGuards(AiAuthGuard)
export class AiController {
  constructor(private readonly aiService: AiService) {}

  // POST /ai/parse-jadwal — ubah teks bebas menjadi draf jadwal makan
  @Post('parse-jadwal')
  parseJadwal(@Body() body: ParseJadwalDto) {
    return this.aiService.parseJadwalFromText(body?.teks);
  }
}

