# Structure

There's 3 directories that need attention `src/common` , `src/server` and `src/app/api`

-   `src/common` holds shared code between the client and server
    -   `src/common/models` holds all the definitions for resources, be it LLM input/output schemas, endpoint bodies, database models
        -   these are all zod objects here
-   `src/server` has the server code obviously
    -   `src/server/components` holds directories split by resource/feature (should be only resource)
    -   each resource can have the following files `controller.ts` , `router.ts`, `database.ts`
    -   `controller.ts` holds the business logic for the route
    -   `router.ts` holds only the definitions for the endpoints, it should contain no business logic, it should only handle route-level business logic
        -   **take a look at the proper way to define a route below**
    -   `database.ts` holds functions that perform CRUD operations on the database, it shouldn't contain any business logic
-   `src/app/api` is where you define the endpoints
    -   **you only need to export the import from `router.ts` (it should be a one-liner for each endpoint)**
    -   e.g.

```ts
import { campaign } from "@/server/components/campaigns/router";

export const PUT = campaign.companies.PUT;
```

# Route definition

For defining a route there is a route factory function in `src/server/utils/routes/index.ts`

The route factory does the following:

-   Let's you define the authentication requirements (`none`, `optional`, `required`)

    -   this route handler automatically errors out or passes depending on the supabase session and the set authentication requirement
    -   if this is defined as optional or required, the `user` is passed in as a parameter to the callback, eliminating the need to call `getUser` or similar functions
    -   it also provides a `workspace` object which corresponds to the current workspace set on the user object

-   Let's you define a body schema for the route

    -   if a zod object is passed in for the `body` parameter, then this function will error out if zod parsing fails for the request, it does it all automatically
    -   if no body is set, no parsing will be attempted and any body will be accepted
    -   **define the models in `src/common/models/api`**

-   Let's you define the response schema for that route

    -   if a response schema is provided, the returned response will be parsed by zod and if it fails, the route handler will throw an error
    -   if there is no returned response from the provided function (undefined), the route handler will return 200 and an object `{ success: true }` by default

-   Let's you define the parameters of the route by passing in a type
    -   e.g. by passing in the body as the first generic and passing in a literal "id" as the second parameter, we'll get type safety for both the body and params and if anything is out of order, the route handler will error out

```ts
const workspace = {
    PUT: route<typeof campaignCompanyUpdate, "id">(
        {
            auth: "required",
            body: campaignCompanyUpdate,
            response: campaignCompanyRow,
        },
        async function ({ user, body, params }) {
            const updatedCampaignCompany =
                await controller.updateCampaignCompany(user, params.id, body);

            return updatedCampaignCompany;
        },
    ),
};
```

# Supabase

## Database schema changes

Database schema changes are managed with migrations Every change in the database should be associated with a migration prior to pushing to a development stage in git

After making changes to the local supabase instance run the following command to create a migration then run the migration workflow for the respective environment on Github

```sh
npm run db:migrate <migration_name>
```

## Supabase type generation

After making changes to the local supabase instance you're required to generate the types for TS development. Supabase has a CLI command for connecting to the local Supabase instance and generating a type declaration file.

```sh
npm run db:types
```

## Database entity type definitions

Supabase's type definitions generated above aren't used in the code base but serve as a check when running tests. Running `npm test` will run tests in `__tests__` and if there are any mismatch between the manually defined zod models and the generated types, the test will fail.

Defining the models has to be done as mentioned above (define them in `src/common/models/db`)  
Any time any change is made to the database schema, the changes need to be reflected in the models.

## Supabase interfaces

There are 3 methods for instantiating a supabase client:

1. `createSupabaseServiceClient` - (should be used by default) has admin level access to the database, it should be used throughout the backend but always in conjunction with `user_id` and `workspace_id` fields to prevent unauthorized access (**CANNOT BE IMPORTED/USED ON THE FRONTEND**)
2. `createSupabaseServerClient` - instantiates a client using the user's supabase session, used when you need user-level access to the database respecting the RLS policies on tables
3. `createSupabaseClient` - instantiates a client in the frontend (**SHOULD NOT BE USED ANYMORE** because we're transitioning to backend-only database access)
