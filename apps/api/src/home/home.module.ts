import { Module } from '@nestjs/common';
import { ActivitiesModule } from '../activities/activities.module.js';
import { DestinationsModule } from '../destinations/destinations.module.js';
import { GalleryModule } from '../gallery/gallery.module.js';
import { HotelsModule } from '../hotels/hotels.module.js';
import { TestimonialsModule } from '../testimonials/testimonials.module.js';
import { ToursModule } from '../tours/tours.module.js';
import { VehiclesModule } from '../vehicles/vehicles.module.js';
import { HomeController } from './home.controller.js';
import { HomeService } from './home.service.js';

@Module({
  imports: [
    DestinationsModule,
    ToursModule,
    VehiclesModule,
    HotelsModule,
    ActivitiesModule,
    GalleryModule,
    TestimonialsModule,
  ],
  controllers: [HomeController],
  providers: [HomeService],
})
export class HomeModule {}
