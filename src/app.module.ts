import { Module } from '@nestjs/common';
import { CosmeticModule } from './modules/cosmetic/cosmetic.module';
import { ConfigModule } from '@nestjs/config';
import Joi from 'joi';
import { Env } from './core/enums/env.enums';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            validationSchema: Joi.object({
                [Env.AmoDomain]: Joi.string().required(),
                [Env.AmoAccessToken]: Joi.string().required(),
                [Env.AmoCheckTaskTypeId]: Joi.number().required(),
            }),
        }),
        CosmeticModule,
    ],
})
export class AppModule {}
