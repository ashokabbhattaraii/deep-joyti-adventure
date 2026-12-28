import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { PhotoResolverService } from '../common/photo-resolver.service';

@Global()
@Module({
  providers: [PrismaService, PhotoResolverService],
  exports: [PrismaService, PhotoResolverService],
})
export class PrismaModule {}
