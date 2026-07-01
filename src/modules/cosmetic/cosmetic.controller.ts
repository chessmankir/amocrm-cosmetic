import { Body, Controller, Post } from '@nestjs/common';
import { CosmeticService } from './cosmetic.service';
import { CosmeticResponse } from './RDO/cosmetic-webhook.rdo';
import * as LeadTypes from './RDO/cosmetic-webhook.rdo';

@Controller('amo')
export class CosmeticController {
    constructor(private readonly cosmeticService: CosmeticService) {}

    @Post('webhook/lead-added')
    public async leadAddWebhook(@Body() body: LeadTypes.LeadAddWebhookRDO): Promise<CosmeticResponse> {
        try {
            await this.cosmeticService.handleLeadAdded(body);

            return {
                success: true,
            };
        } catch (error) {
            return {
                success: false,
                message: error.message,
            };
        }
    }

    @Post('webhook/lead-updated')
    public async leadUpdatedWebhook(@Body() body: LeadTypes.LeadUpdateWebhookRDO): Promise<CosmeticResponse> {
        try {
            await this.cosmeticService.handleLeadUpdated(body);
            return {
                success: true,
            };
        } catch (error) {
            return {
                success: false,
                message: error.message,
            };
        }
    }
}
