import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AdminApiKeyGuard } from '../common/admin-api-key.guard.js';
import {
  isPaginationRequested,
  parsePagination,
} from '../common/pagination.util.js';
import { ToursService } from './tours.service.js';

@Controller('tours')
export class ToursController {
  constructor(private readonly toursService: ToursService) {}

  /** Public list: returns published packages only. */
  @Get()
  findAll(
    @Query('category') category?: string,
    @Query('destination') destination?: string,
    @Query('featured') featured?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const filter = {
      status: 'published' as const,
      ...(category ? { category } : {}),
      ...(destination ? { destination } : {}),
      ...(featured === 'true'
        ? { featured: true }
        : featured === 'false'
          ? { featured: false }
          : {}),
    };
    if (isPaginationRequested({ page, limit })) {
      return this.toursService.findPaginated(
        filter,
        parsePagination({ page, limit }),
      );
    }
    return this.toursService.findAll(filter);
  }

  /** Admin list: returns published and draft packages. */
  @Get('all')
  @UseGuards(AdminApiKeyGuard)
  findAllForAdmin() {
    return this.toursService.findAll({});
  }

  /** Admin single-package lookup (includes drafts). */
  @Get('admin/:slug')
  @UseGuards(AdminApiKeyGuard)
  findOneForAdmin(@Param('slug') slug: string) {
    return this.toursService.findOne(slug, true);
  }

  @Get(':slug/related')
  findRelated(
    @Param('slug') slug: string,
    @Query('limit') limit?: string,
  ) {
    return this.toursService.findRelated(slug, limit ? Number(limit) : 3);
  }

  @Get(':slug')
  findOne(@Param('slug') slug: string) {
    return this.toursService.findOne(slug, false);
  }

  @Post()
  @UseGuards(AdminApiKeyGuard)
  create(@Body() body: unknown) {
    return this.toursService.create(body);
  }

  @Patch(':slug')
  @UseGuards(AdminApiKeyGuard)
  update(@Param('slug') slug: string, @Body() body: unknown) {
    return this.toursService.update(slug, body);
  }

  @Delete(':slug')
  @UseGuards(AdminApiKeyGuard)
  remove(@Param('slug') slug: string) {
    return this.toursService.remove(slug);
  }
}
