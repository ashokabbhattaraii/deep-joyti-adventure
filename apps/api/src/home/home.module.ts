import { Module } from '@nestjs/common';
import { ActivitiesModule } from '../activities/activities.module';
import { DestinationsModule } from '../destinations/destinations.module';
import { GalleryModule } from '../gallery/gallery.module';
import { HotelsModule } from '../hotels/hotels.module';
import { TestimonialsModule } from '../testimonials/testimonials.module';
import { ToursModule } from '../tours/tours.module';
import { VehiclesModule } from '../vehicles/vehicles.module';
import { HomeController } from './home.controller';
import { HomeService } from './home.service';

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
