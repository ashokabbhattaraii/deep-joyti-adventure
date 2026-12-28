import { Body, Controller, Get, Param, Put, UseGuards } from '@nestjs/common';
import { AdminApiKeyGuard } from '../common/admin-api-key.guard.js';
import { HomeService } from './home.service.js';

@Controller()
export class HomeController {
  constructor(private readonly homeService: HomeService) {}

  @Get('home')
  getHome() {
    return this.homeService.getHome();
  }

  @Get('site-config/:key')
  getConfig(@Param('key') key: string) {
    return this.homeService.getConfig(key);
  }

  @Put('site-config/:key')
  @UseGuards(AdminApiKeyGuard)
  upsertConfig(@Param('key') key: string, @Body() body: unknown) {
    return this.homeService.upsertConfig(key, body);
  }
}
