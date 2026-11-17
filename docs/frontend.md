# Stack

# UI components

-   Chakra UI
-   Tailwind

# Structure

-   `src/client/api` contains the query defintions and mutations for consuming the backend API
-   `src/client/components` contains all the UI components
    -   To define a new component, create a new directory for that group of components, and in it define the components
-   `src/client/hooks` contains any hooks (file name must start with `use`)
-   `src/client/services` contains any interfaces for consuming 3rd party services (or the backend API)
-   `src/client/utils` contains any utility functions
-   `src/client/theme` contains theming configuration for Chakra UI

# HTML Semantics

### Buttons

Use the `<Button />` component for buttons

### Links

If navigating within the app, use the `<Link />` component imported from `next/link` (to style it add classes) If navigating outside the app you can use the `<Link />` component.

If the component directly navigates to another page, use the `<Link />` component (don't use buttons with `onClick` handlers or similar solutions)

# React query

State management is done with `react-query`.  
To consume a resource from the API, the following steps are required:

1. Define the query definition using `query-key-factory`
2. Invoke the query using `useQuery`

## Query key factory

The query definitions are stored in `src/client/api/query-keys` To create a new query definition, create a new file `src/client/api/query-keys/${resourceName}`

To define fetching all of a single resource (fetching all users):

```ts
const userApi = createQueryKeys("users", {
    all: {
        queryKey: null,
        queryFn: function () {
            return apiClient.get<UserRow[]>("/users");
        },
    },
});
```

To define fetching a single resource (fetching a single user):

```ts
const userApi = createQueryKeys("users", {
    single: (userId: string) => ({
        queryKey: [userId],
        queryFn: function () {
            return apiClient.get<UserRow>(`/users/${userId}`);
        },
    }),
});
```

To define fetching nested resources (fetching all campaigns for a user):

```ts
const userApi = createQueryKeys("users", {
    single: (userId: string) => ({
        queryKey: [userId],
        queryFn: function () {
            return apiClient.get<UserRow>(`/users/${userId}`);
        },
        contextQueries: {
            campaigns: {
                queryKey: null,
                queryFn: function () {
                    return apiClient.get<CampaignRow[]>(
                        `/users/${userId}/campaigns`,
                    );
                },
            },
        },
    }),
});
```

Use other query definitions as reference for the implementation

Documentation: https://github.com/lukemorales/query-key-factory

## useQuery

Using the above query definitions, use `useQuery` to fetch data from the API.

Example:

```ts
const { data, isLoading, error } = useQuery(userApi.all);

const { data } = useQuery(userApi.single(userId));

const { data } = useQuery({
    ...userApi.single(userId),
    enabled: userExists,
});
```

## useMutation

`useMutation` is used to perform async operations and to mutate the state of the query cache. It also provides state management for the mutation itself (loading, error, etc.).

Mutations are defined in `src/client/api/mutations`  
They're grouped by the resource (e.g. `src/client/api/mutations/campaign.ts`)

To define a mutation:

```ts
export const useCreateCampaign = () => {
    return useMutation({
        mutationFn: (body: LaunchCampaignBody) =>
            apiClient.post<LaunchCampaignResponse, LaunchCampaignBody>(
                "/campaign",
                body,
            ),
        onSuccess: (campaign) => {
            queryClient.setQueryData(
                campaignApi.single(campaign.id).queryKey,
                campaign,
            );
        },
    });
};
```

To consume the mutation:

```ts
const { mutateAsync: createCampaign, isPending: isCreateCampaignPending } =
    useCreateCampaign();

async function onClickCreateCampaign() {
    try {
        await createCampaign({ name: "My campaign" });

        // Handle success
    } catch (error) {
        // Handle error
    }
}
```

### IMPORTANT

The `onSuccess` callback is used to update the state of the query cache. It shouldn't be used for any state management outside of the `react-query` context.  
Meaning, if a resource is modified after a mutation, it **needs** to be updated in the query cache.  
Note that the `queryClient` is a global object that's imported

You may also optimistically update the query cache using `onMutate` to set the query cache state as the quuery is invoked and `onError` to roll it back if it fails.

# Modals

`src/client/components/modals` contains all modals in the app  
`src/client/components/modals/${modalName}` is for a specific modal  
`src/client/components/modals/${modalName}/use${modalName}.ts` contains the hook for that modal  
`src/client/components/modals/${modalName}/${modalName}.tsx` contains the modal itself

To define a new modal:

1. Create the modal component for the modal in `src/client/components/modals/${modalName}/${modalName}.tsx`

```tsx
export type ModalNameModalProps = {
    // Define props here
};

export function ModalNameModal(props: ModalNameModalProps) {
    const { close } = useModal();

    return (
        <Modal isOpen onClose={close}>
            <ModalOverlay />

            <ModalContent>
                <ModalCloseButton />
                <ModalHeader>Modal title</ModalHeader>

                <ModalBody>Modal body</ModalBody>
            </ModalContent>
        </Modal>
    );
}
```

2. Create the hook for the modal in `src/client/components/modals/${modalName}/use${modalName}.ts`

```ts
export type UseModalNameModalOptions = ModalNameModalProps;

export function useModalNameModal(props: UseModalNameModalOptions) {
    const modal = useModal<ModalNameModalProps>(Modals.ModalNameModal);

    return {
        open: (options?: Omit<UseModalNameModalOptions, "onSubmit">) => {
            modal.open({ ...options, ...props });
        },
        close: modal.close,
    };
}
```

3. Define the modal component in `src/client/components/modal/modal-renderer/ModalConfig.ts`

```ts
export enum Modals {
    // ...
    ModalNameModal,
}

export const modalsConfig: Record<Modals, LazyExoticComponent<any>> = {
    // ...
    [Modals.ModalNameModal]: React.lazy(() =>
        import("../ModalNameModal").then((mod) => ({
            default: mod.ModalNameModal,
        })),
    ),
};
```

4. Consume the modal as: `const { open } = useModalNameModal({ ... });`

```tsx
export function MyComponent() {
    const { open } = useModalNameModal({ ... });

    return <Button onClick={() => open()}>Open modal</Button>;
}
```

The modal should not modify outside state. The flow should be as follows:

1. Open the modal
2. Modify the state inside the modal
3. Return and handle the result and close the modal

Use any other modal as reference for the implementation

# Toasts

For toasts, use react-hot-toast.  
To display a toast:

1. `import { toast } from "react-hot-toast";`
2. `toast.success("Success message");`

# Tables

Use `react-table` for displaying tables

There is a component that handles rendering tables in `src/client/components/common/Table.tsx`

To use it invoke the `useTable` hook and pass in the columns and data

```tsx
const { data, isLoading } = useQuery(campaignApi.all);

const columnHelper = createColumnHelper<CampaignRow>();

const table = useTable({
    columns: [
        columnHelper.accessor("name", {
            header: "Name",
        }),
    ],
    data,
});

return <Table table={table} isLoading={isLoading} />;
```

# Forms

Use `react-hook-form` for form validation

A form should be a separate component.

In the component define the following (example campaign form component):

1. A zod object defining the form schema (`campaignFormSchema`)
1. The type for the form schema (`CampaignFormSchema`)
1. The validation schema object (`const validationSchema = toFormikValidationSchema(campaignFormSchema);`)
1. The props for the form component using the FormikConfig props and any additional props for displaying additional data in the form (`type CampaignFormProps = FormikConfig<CampaignFormSchema> & {...}`)
1. The form component itself (`CampaignForm`)

Make sure to handle error message and the loader while submitting the form
