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
import { VehiclesService } from './vehicles.service.js';

@Controller('vehicles')
export class VehiclesController {
  constructor(private readonly vehiclesService: VehiclesService) {}

  @Get()
  findAll() {
    return this.vehiclesService.findAll();
  }

  @Get(':slug')
  findOne(@Param('slug') slug: string) {
    return this.vehiclesService.findOne(slug);
  }

  @Post()
  @UseGuards(AdminApiKeyGuard)
  create(@Body() body: unknown) {
    return this.vehiclesService.create(body);
  }

  @Patch(':slug')
  @UseGuards(AdminApiKeyGuard)
  update(@Param('slug') slug: string, @Body() body: unknown) {
    return this.vehiclesService.update(slug, body);
  }

  @Delete(':slug')
  @UseGuards(AdminApiKeyGuard)
  remove(@Param('slug') slug: string) {
    return this.vehiclesService.remove(slug);
  }
}
