import { CosmeticLead, LeadAddWebhookRDO, LeadUpdateWebhookRDO } from './RDO/cosmetic-webhook.rdo';
import { Injectable } from '@nestjs/common';
import { ContactService } from '../contact/contact.service';
import { ContactRdo } from '../contact/RDO/contact.rdo';
import { AmoService } from '../amo/amo.service';
import { TaskService } from '../task/task.service';

@Injectable()
export class CosmeticService {
    constructor(
        private readonly amoService: AmoService,
        private readonly contactService: ContactService,
        private readonly taskService: TaskService
    ) {}

    public async handleLeadAdded(body: LeadAddWebhookRDO): Promise<void> {
        const lead = body?.leads?.add?.[0];
        if (!lead) {
            throw new Error('Lead not found');
        }
        await this.calculateAndUpdateLeadBudget(lead);
    }

    public async handleLeadUpdated(body: LeadUpdateWebhookRDO): Promise<void> {
        const lead = body?.leads?.update?.[0];
        if (!lead) {
            throw new Error('Lead not found');
        }
        await this.calculateAndUpdateLeadBudget(lead);
    }

    private async calculateAndUpdateLeadBudget(leadFromWebhook: CosmeticLead): Promise<void> {
        const leadId = Number(leadFromWebhook.id);
        const selectedServices = this.getSelectedServicesFromLead(leadFromWebhook);
        if (!selectedServices.length) {
            return;
        }
        const contact = await this.getMainContactWithLead(leadId);
        if (!contact) {
            return;
        }
        const budget = this.calculateBudgetByContact(selectedServices, contact);
        const currentBudget = Number(leadFromWebhook.price ?? 0);
        if (currentBudget === budget) {
            await this.taskService.createCheckBudgetTaskIfNotExists(leadId, Number(leadFromWebhook.responsible_user_id));
            return;
        }
        await this.updateLeadBudget(leadId, budget);
        await this.taskService.createCheckBudgetTaskIfNotExists(leadId, Number(leadFromWebhook.responsible_user_id));
    }

    private calculateBudgetByContact(selectedServices: string[], contact: ContactRdo): number {
        return selectedServices.reduce((sum, serviceName) => {
            const price = this.getServicePriceFromContact(contact, serviceName);
            return sum + price;
        }, 0);
    }

    private async updateLeadBudget(leadId: number, budget: number): Promise<void> {
        await this.amoService.request(`/api/v4/leads/${leadId}`, {
            method: 'PATCH',
            body: JSON.stringify({
                price: budget,
            }),
        });
    }

    private getServicePriceFromContact(contact: ContactRdo, serviceName: string): number {
        const field = contact.custom_fields_values?.find((custom_field) => custom_field.field_name === serviceName);
        return Number(field?.values?.[0]?.value ?? 0);
    }

    private getSelectedServicesFromLead(lead: CosmeticLead): string[] {
        const servicesField = lead.custom_fields?.find((field) => field.name === 'Услуги');
        return servicesField?.values?.map((service) => service.value) ?? [];
    }

    private async getMainContactWithLead(leadId: number): Promise<ContactRdo> {
        const contactIdsWithLead = await this.amoService.request<CosmeticLead>(`/api/v4/leads/${leadId}?with=contacts`);
        const mainContact = contactIdsWithLead?._embedded?.contacts?.find((contact) => {
            return contact.is_main;
        });
        if (!mainContact) {
            throw new Error('Could not find a contact');
        }
        const contact = await this.contactService.getContactById(mainContact.id);
        return contact;
    }
}
