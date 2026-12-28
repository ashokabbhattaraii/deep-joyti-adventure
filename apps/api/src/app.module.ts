import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { PhotosModule } from './photos/photos.module.js';
import { DestinationsModule } from './destinations/destinations.module.js';
import { ToursModule } from './tours/tours.module.js';
import { VehiclesModule } from './vehicles/vehicles.module.js';
import { HotelsModule } from './hotels/hotels.module.js';
import { ActivitiesModule } from './activities/activities.module.js';
import { GalleryModule } from './gallery/gallery.module.js';
import { TestimonialsModule } from './testimonials/testimonials.module.js';
import { InquiriesModule } from './inquiries/inquiries.module.js';
import { HomeModule } from './home/home.module.js';
import { MediaModule } from './media/media.module.js';
import { CategoriesModule } from './categories/categories.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com,
    // then run `npx @nestjs/observe link` to write your key pair into .env.
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'api',
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    PhotosModule,
    DestinationsModule,
    ToursModule,
    VehiclesModule,
    HotelsModule,
    ActivitiesModule,
    GalleryModule,
    TestimonialsModule,
    InquiriesModule,
    HomeModule,
    MediaModule,
    CategoriesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
