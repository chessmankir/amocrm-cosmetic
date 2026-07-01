import { Injectable } from '@nestjs/common';
import { AmoService } from '../amo/amo.service';
import { ContactRdo } from './RDO/contact.rdo';

@Injectable()
export class ContactService {
    constructor(private readonly amoService: AmoService) {}

    public async getContactById(contactId: number): Promise<ContactRdo> {
        const contact = await this.amoService.request<ContactRdo>(`/api/v4/contacts/${contactId}`);

        if (!contact) {
            throw new Error('Contact not found');
        }

        return contact;
    }
}
