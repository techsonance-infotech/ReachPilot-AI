export interface FindymailContact {
    name: string;
    email: string;
    domain: string;
}

export interface FindymailWebhookResponse {
    contact: FindymailContact;
}
