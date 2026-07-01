export type LeadUpdateWebhookRDO = {
    leads?: {
        update?: CosmeticLead[];
    };
};

export type LeadAddWebhookRDO = {
    leads?: {
        add?: CosmeticLead[];
    };
};

export type CosmeticLead = {
    id: string;
    name: string;
    price: string;
    responsible_user_id: string;
    custom_fields?: CosmeticLeadField[];
    _embedded?: {
        contacts?: CosmeticLeadEmbeddedContact[];
    };
};

export type CosmeticLeadEmbeddedContact = {
    id: number;
    is_main: boolean;
};

export type CosmeticLeadField = {
    id: string;
    name: string;
    values?: CosmeticLeadFieldValue[];
};

export type CosmeticLeadFieldValue = {
    value: string;
    enum: string;
};

export type CosmeticResponse = {
    success: boolean;
    message?: string;
};
