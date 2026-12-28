import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service.js';
import { PhotoResolverService } from '../common/photo-resolver.service.js';

@Global()
@Module({
  providers: [PrismaService, PhotoResolverService],
  exports: [PrismaService, PhotoResolverService],
})
export class PrismaModule {}
