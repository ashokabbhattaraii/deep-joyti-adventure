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
import { DestinationsService } from './destinations.service.js';

@Controller('destinations')
export class DestinationsController {
  constructor(private readonly destinationsService: DestinationsService) {}

  @Get()
  findAll() {
    return this.destinationsService.findAll();
  }

  @Get(':slug')
  findOne(@Param('slug') slug: string) {
    return this.destinationsService.findOne(slug);
  }

  @Post()
  @UseGuards(AdminApiKeyGuard)
  create(@Body() body: unknown) {
    return this.destinationsService.create(body);
  }

  @Patch(':slug')
  @UseGuards(AdminApiKeyGuard)
  update(@Param('slug') slug: string, @Body() body: unknown) {
    return this.destinationsService.update(slug, body);
  }

  @Delete(':slug')
  @UseGuards(AdminApiKeyGuard)
  remove(@Param('slug') slug: string) {
    return this.destinationsService.remove(slug);
  }
}
