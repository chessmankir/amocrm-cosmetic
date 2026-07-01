import { Module } from '@nestjs/common';
import { ContactService } from './contact.service';
import { AmoModule } from '../amo/amo.module';

@Module({
    imports: [AmoModule],
    providers: [ContactService],
    exports: [ContactService],
})
export class ContactModule {}
