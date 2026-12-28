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

  /** Public endpoint: returns only approved reviews for the website. */
  @Get()
  findAll() {
    return this.testimonialsService.findApproved();
  }

  /** Admin endpoint: returns pending, approved, and rejected reviews. */
  @Get('all')
  @UseGuards(AdminApiKeyGuard)
  findAllForAdmin() {
    return this.testimonialsService.findAllForAdmin();
  }

  /** Public endpoint: accepts short guest feedback queued for admin approval. */
  @Post('submit')
  submitPublic(@Body() body: unknown) {
    return this.testimonialsService.submitPublic(body);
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
