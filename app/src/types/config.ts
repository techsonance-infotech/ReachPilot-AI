export type Theme =
    | "light"
    | "dark"
    | "cupcake"
    | "bumblebee"
    | "emerald"
    | "corporate"
    | "synthwave"
    | "retro"
    | "cyberpunk"
    | "valentine"
    | "halloween"
    | "garden"
    | "forest"
    | "aqua"
    | "lofi"
    | "pastel"
    | "fantasy"
    | "wireframe"
    | "black"
    | "luxury"
    | "dracula"
    | "";

export interface ConfigProps {
    appName: string;
    appDescription: string;
    domainName: string;
    campaigns: {
        startWorkingHours: number;
        endWorkingHours: number;
    };
    stripe: {
        plans: {
            isFeatured?: boolean;
            priceId: string;
            name: string;
            description?: string;
            price: number;
            priceAnchor?: number;
            features: {
                name: string;
            }[];
        }[];
    };
    aws?: {
        bucket?: string;
        bucketUrl?: string;
        cdn?: string;
    };
    mailgun: {
        subdomain: string;
        fromNoReply: string;
        fromAdmin: string;
        supportEmail?: string;
        forwardRepliesTo?: string;
    };
    environment: {
        isDemoOrDev: boolean;
    };
    auth: {
        loginUrl: string;
        callbackUrl: string;
    };
    landingPageService: {
        customDomainDns: string | null;
        url: string;
    };
    linkedIn: {
        workflowIds: {
            salesNavigatorAccount: string;
            basicAccount: string;
        };
    };
}

export type RefreshedSfTokens = {
    refreshToken?: string;
    accessToken?: string;
    instanceUrl?: string;
};
export type ManageSfTokens = {
    refreshToken: string;
    accessToken: string;
    instanceUrl: string;
};
export type CampaignMemberMetaData = {
    fieldName: string;
    fieldType: string;
};

export type CampaignMemberFields = {
    standardFields: string[];
    customFields: string[];
};

export type UpsertSalesforceCampaignMembers = {
    totInsertedRecords: number;
    totUpdatedRecords: number;
};
export type UpsertSalesforceCampaigns = {
    totInsertedRecords: number;
    totUpdatedRecords: number;
};

export type SyncCampaignMembersInput = {
    campaign_id: string | null;
    workspace_id: string | null;
};
export type SyncLogInput = {
    workspace_id: string;
    sync_type: string;
    sync_entity: string;
    status: string;
    exception_details: string;
};

export type Campaign = {
    Id: string;
    Name: string;
    Status: string;
    IsDeleted: boolean;
    IsActive: boolean;
    Description: string;
    NumberOfLeads: number;
    NumberOfConvertedLeads: number;
    NumberOfContacts: number;
};

export type CampaignMember = {
    Id: string;
    IsDeleted: boolean;
    CampaignId: string;
    LeadId: string | null;
    ContactId: string | null;
    Status: string;
    HasResponded: boolean;
    CreatedDate: string;
    CreatedById: string;
    LastModifiedDate: string;
    LastModifiedById: string;
    SystemModstamp: string;
    FirstRespondedDate: string | null;
    Salutation: string | null;
    Name: string | null;
    FirstName: string | null;
    LastName: string | null;
    Title: string | null;
    Street: string | null;
    City: string | null;
    State: string | null;
    PostalCode: string | null;
    Country: string | null;
    Email: string | null;
    Phone: string | null;
    Fax: string | null;
    MobilePhone: string | null;
    Description: string | null;
    DoNotCall: boolean;
    HasOptedOutOfEmail: boolean;
    HasOptedOutOfFax: boolean;
    LeadSource: string | null;
    CompanyOrAccount: string | null;
    Type: string | null;
    LeadOrContactId: string | null;
    LeadOrContactOwnerId: string | null;
    linkedin_url_field?: string;
};
export type SFCampaignList = {
    Id: string;
    Name: string;
    Status: string;
    IsDeleted: boolean;
    IsActive: boolean;
    Description: string;
    NumberOfLeads: number;
    NumberOfConvertedLeads: number;
    NumberOfContacts: number;
};
export enum EntityTypes {
    Configure = "configure",
    Campaigns = "campaigns",
    CampaignMembers = "campaign_members",
    SFActivityLogs = "salesforce_activity_logs",
    HSActivityLogs = "HShubspot_sync_logs",
    HSContacts = "hscontacts",
    HSLists = "hslists",
}

export interface SFCampaignResult {
    Id: string;
    Name: string;
    Status: string;
    IsDeleted: boolean;
    IsActive: boolean;
    Description: string;
    NumberOfLeads: number;
    NumberOfConvertedLeads: number;
    NumberOfContacts: number;
}
export interface SFCampaignMemberResult {
    Id: string;
    IsDeleted: boolean;
    CampaignId: string;
    LeadId: string | null;
    ContactId: string | null;
    Status: string;
    HasResponded: boolean;
    CreatedDate: string;
    CreatedById: string;
    LastModifiedDate: string;
    LastModifiedById: string;
    SystemModstamp: string;
    FirstRespondedDate: string | null;
    Salutation: string;
    Name: string;
    FirstName: string;
    LastName: string;
    Title: string | null;
    Street: string | null;
    City: string | null;
    State: string | null;
    PostalCode: string | null;
    Country: string | null;
    Email: string | null;
    Phone: string | null;
    Fax: string | null;
    MobilePhone: string | null;
    Description: string | null;
    DoNotCall: boolean;
    HasOptedOutOfEmail: boolean;
    HasOptedOutOfFax: boolean;
    LeadSource: string | null;
    CompanyOrAccount: string | null;
    Type: string;
    LeadOrContactId: string;
    LeadOrContactOwnerId: string;
}

export interface SFCampaignMemberMetaData {
    aggregatable: boolean;
    autoNumber: boolean;
    byteLength: number;
    calculated: boolean;
    calculatedFormula: null;
    cascadeDelete: boolean;
    caseSensitive: boolean;
    compoundFieldName: null;
    controllerName: null;
    createable: boolean;
    custom: boolean;
    defaultValue: null;
    defaultValueFormula: null;
    defaultedOnCreate: boolean;
    dependentPicklist: boolean;
    deprecatedAndHidden: boolean;
    digits: number;
    displayLocationInDecimal: boolean;
    encrypted: boolean;
    externalId: boolean;
    extraTypeInfo: null;
    filterable: boolean;
    filteredLookupInfo: null;
    groupable: boolean;
    highScaleNumber: boolean;
    htmlFormatted: boolean;
    idLookup: boolean;
    inlineHelpText: null;
    label: string;
    length: number;
    mask: null;
    maskType: null;
    name: string;
    nameField: boolean;
    namePointing: boolean;
    nillable: boolean;
    permissionable: boolean;
    picklistValues: Array<string>;
    polymorphicForeignKey: boolean;
    precision: number;
    queryByDistance: boolean;
    referenceTargetField: null;
    referenceTo: Array<string>;
    relationshipName: null;
    relationshipOrder: null;
    restrictedDelete: boolean;
    restrictedPicklist: boolean;
    scale: number;
    searchPrefilterable: boolean;
    soapType: string;
    sortable: boolean;
    type: string;
    unique: boolean;
    updateable: boolean;
    writeRequiresMasterRead: boolean;
}

export type SFTokenSetParameters = {
    access_token: string;
    refresh_token: string;
    signature: string;
    scope: string;
    id_token: string;
    instance_url: string;
    id: string;
    token_type: string;
    issued_at: string;
    [key: string]: unknown;
};
export type SFProfileParameters = {
    sub: string;
    name: string;
    email: string;
    user_id: string;
    user_type: string;
    picture: string;
    [key: string]: unknown;
};

export type CampaignMemberExtended = CampaignMember & Record<string, string>;
export type SFCampaignMemberResultExtended = SFCampaignMemberResult &
    Record<string, string>;

export type HubspotContacts = {
    id: string;
    list_id: number;
    properties: HubspotContactsPropertiesExtended;
};
type HubspotContactsProperties = {
    firstname: string;
    lastname: string;
    email?: string;
    phone?: string;
    company?: string;
    jobtitle?: string;
    address?: string;
    city?: string;
    state?: string;
    zip?: string;
};
export type HubspotContactsPropertiesExtended = HubspotContactsProperties &
    Record<string, string>;

export type HubspotCampaigns = {
    id: string;
    appId: string;
    appName: string;
};
type HubspotContactPropertyOptions = {
    value: string;
    readOnly: boolean;
    hidden: boolean;
    label: string;
    description: string;
    doubleData: number;
    displayOrder: number;
};
export type HubspotContactProperties = {
    name: string;
    label: string;
    description: string;
    groupName: string;
    type: string;
    fieldType: string;
    fieldLevelPermission: string | null;
    hidden: boolean;
    searchableInGlobalSearch: boolean;
    hasUniqueValue: boolean;
    createdUserId: string | null;
    externalOptionsReferenceType: string | null;
    optionSortStrategy: string | null;
    dataSensitivity: string;
    currencyPropertyName: string | null;
    textDisplayHint: string | null;
    optionsAreMutable: string | null;
    searchTextAnalysisMode: string | null;
    updatedAt: number;
    createdAt: number;
    formField: boolean;
    displayOrder: number;
    readOnlyValue: boolean;
    readOnlyDefinition: boolean;
    mutableDefinitionNotDeletable: boolean;
    favorited: boolean;
    favoritedOrder: number;
    calculated: boolean;
    externalOptions: boolean;
    displayMode: string;
    showCurrencySymbol: string | null;
    hubspotDefined: boolean;
    deleted: string | null;
    referencedObjectType: string | null;
    isCustomizedDefault: boolean;
    sensitiveDataCategories: Array<string>;
    updatedUserId: string | null;
    numberDisplayHint: string | null;
    options: HubspotContactPropertyOptions[];
};

export type MemberList = {
    listId: number;
    contactId: string;
};
