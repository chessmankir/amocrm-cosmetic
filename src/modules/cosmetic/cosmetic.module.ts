import { Module } from '@nestjs/common';
import { CosmeticController } from './cosmetic.controller';
import { CosmeticService } from './cosmetic.service';
import { ContactModule } from '../contact/contact.module';
import { AmoModule } from '../amo/amo.module';
import { TaskModule } from '../task/task.module';

@Module({
    imports: [ContactModule, AmoModule, TaskModule],
    controllers: [CosmeticController],
    providers: [CosmeticService],
})
export class CosmeticModule {}
