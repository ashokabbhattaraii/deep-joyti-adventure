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
import { CategoriesService, parseScope } from './categories.service.js';

@Controller('categories')
export class CategoriesController {
  constructor(private readonly categories: CategoriesService) {}

  @Get()
  list(@Query('scope') scope?: string) {
    return this.categories.list(parseScope(scope ?? 'gallery'));
  }

  @Post()
  @UseGuards(AdminApiKeyGuard)
  create(@Body() body: unknown) {
    return this.categories.create(body);
  }

  @Patch('reorder')
  @UseGuards(AdminApiKeyGuard)
  reorder(@Body() body: unknown) {
    return this.categories.reorder(body);
  }

  @Patch(':id')
  @UseGuards(AdminApiKeyGuard)
  rename(@Param('id') id: string, @Body() body: unknown) {
    return this.categories.rename(id, body);
  }

  @Delete(':id')
  @UseGuards(AdminApiKeyGuard)
  remove(
    @Param('id') id: string,
    @Query('scope') scope?: string,
    @Query('moveTo') moveTo?: string,
  ) {
    return this.categories.remove(id, parseScope(scope ?? 'gallery'), moveTo);
  }
}
