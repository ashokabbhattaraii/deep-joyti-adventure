import {
  Body,
  Controller,
  Get,
  Headers,
  Ip,
  Post,
} from '@nestjs/common';
import { AuthService } from './auth.service.js';

function extractBearer(header?: string): string | undefined {
  if (!header?.startsWith('Bearer ')) return undefined;
  return header.slice(7).trim() || undefined;
}

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  login(@Body() body: unknown, @Ip() ip: string) {
    return this.authService.login(body, ip);
  }

  @Post('logout')
  logout(@Headers('authorization') authHeader?: string) {
    return this.authService.logout(extractBearer(authHeader));
  }

  @Get('me')
  me(@Headers('authorization') authHeader?: string) {
    return this.authService.me(extractBearer(authHeader));
  }
}
