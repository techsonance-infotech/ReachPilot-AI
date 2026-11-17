# Stack

-   Next.js
-   Supabase

# Formatting

1. In VSCode: install the Prettier extension

    - Open quick search (CTRL + P) and enter `ext install esbenp.prettier-vscode`

2. Enable format on save

    - In VSCode: Open settings and search for "format on save" and enable it

3. Set prettier as the default formatter

    - In VSCode: Open settings and search for "editor.defaultFormatter" and set it to "prettier"

4. Verify that it works

    - Open a file in the project
    - Write `const foo ={ bar:'baz'}` and save the file
    - The result should be `const foo = { bar: "baz" };`

# Linting

1. In VSCode: install the ESLint extension

    - Open quick search (CTRL + P) and enter `ext install dbaeumer.vscode-eslint`

2. Verify that it works

    - Open a file in the project
    - Write `const foo: any = {}`
    - There should appear an error `Unexpected any. Specify a different type. eslint@typescript-eslint/no-explicit-any`

# Verifying code

Occasionally run the following to verify lint and/or formatting errors:

1. Before committing run `npm run ts` to verify that all the services and app build without errors
1. Run `npm run lint` to lint the code
1. Run `npm run format` to format the code

Before committing make sure that the code you've modified builds without errors by running `npm run build`.

# Branch management & contributing

Refer to the following document: https://docs.google.com/spreadsheets/d/1g0hcJO2xi_kaGXZrL5_E06xuTNW8-E8bGtuXzXhPDL8/edit

It explains:

-   which branches serve what purpose
-   which environments we've got
-   how to implement new code into the main workflow
-   commit messages

# Line endings

-   Use LF for all files
-   If the line endings are not set correctly, PRs will not be accepted

# Deployment

It's done automatically using GH actions - the app is hosted on AWS.  
Pushing to demo or prod triggers the deployment.
