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
import { TestimonialsService } from './testimonials.service.js';

@Controller('testimonials')
export class TestimonialsController {
  constructor(private readonly testimonialsService: TestimonialsService) {}

  @Get()
  findAll() {
    return this.testimonialsService.findAll();
  }

  @Post()
  @UseGuards(AdminApiKeyGuard)
  create(@Body() body: unknown) {
    return this.testimonialsService.create(body);
  }

  @Patch(':id')
  @UseGuards(AdminApiKeyGuard)
  update(@Param('id') id: string, @Body() body: unknown) {
    return this.testimonialsService.update(id, body);
  }

  @Delete(':id')
  @UseGuards(AdminApiKeyGuard)
  remove(@Param('id') id: string) {
    return this.testimonialsService.remove(id);
  }
}
