import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AdminApiKeyGuard } from '../common/admin-api-key.guard.js';
import { HotelsService } from './hotels.service.js';

@Controller('hotels')
export class HotelsController {
  constructor(private readonly hotelsService: HotelsService) {}

  @Get()
  findAll() {
    return this.hotelsService.findAll();
  }

  @Get(':slug')
  findOne(@Param('slug') slug: string) {
    return this.hotelsService.findOne(slug);
  }

  @Post()
  @UseGuards(AdminApiKeyGuard)
  create(@Body() body: unknown) {
    return this.hotelsService.create(body);
  }

  @Patch(':slug')
  @UseGuards(AdminApiKeyGuard)
  update(@Param('slug') slug: string, @Body() body: unknown) {
    return this.hotelsService.update(slug, body);
  }

  @Delete(':slug')
  @UseGuards(AdminApiKeyGuard)
  remove(@Param('slug') slug: string) {
    return this.hotelsService.remove(slug);
  }
}
