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
import { InquiriesService } from './inquiries.service.js';

@Controller('inquiries')
export class InquiriesController {
  constructor(private readonly inquiriesService: InquiriesService) {}

  @Get()
  @UseGuards(AdminApiKeyGuard)
  findAll(
    @Query('status') status?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    if (isPaginationRequested({ page, limit })) {
      return this.inquiriesService.findPaginated(
        status,
        parsePagination({ page, limit }),
      );
    }
    return this.inquiriesService.findAll(status);
  }

  @Get(':reference')
  @UseGuards(AdminApiKeyGuard)
  findOne(@Param('reference') reference: string) {
    return this.inquiriesService.findOne(reference);
  }

  @Post()
  create(@Body() body: unknown) {
    return this.inquiriesService.create(body);
  }

  @Patch(':reference/status')
  @UseGuards(AdminApiKeyGuard)
  updateStatus(@Param('reference') reference: string, @Body() body: unknown) {
    return this.inquiriesService.updateStatus(reference, body);
  }

  @Delete(':reference')
  @UseGuards(AdminApiKeyGuard)
  remove(@Param('reference') reference: string) {
    return this.inquiriesService.remove(reference);
  }
}
