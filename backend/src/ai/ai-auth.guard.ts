import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

/**
 * Guard sederhana untuk memproteksi endpoint AI.
 * Mengecek header 'x-app-token' agar sesuai dengan AI_APP_TOKEN di .env.
 */
@Injectable()
export class AiAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const token = request.headers['x-app-token'];
    const expectedToken = process.env.AI_APP_TOKEN;

    if (!expectedToken || !token || token !== expectedToken) {
      throw new UnauthorizedException(
        'Akses ditolak: token autentikasi tidak valid atau tidak ditemukan.',
      );
    }

    return true;
  }
}

