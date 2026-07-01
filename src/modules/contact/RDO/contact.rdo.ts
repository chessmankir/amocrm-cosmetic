export type ContactRdo = {
    id: number;
    name: string;
    custom_fields_values: ContactField[];
};

type ContactField = {
    field_id: number;
    field_name: string;
    values: ContactFieldValue[];
};

type ContactFieldValue = {
    value: string;
};
