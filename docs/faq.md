## 1. Error while starting Supabase

```
> supabase start
Stopping containers...

failed to start docker container: Error response from daemon: driver failed programming external connectivity on endpoint supabase_db_reachpilot (56484cc8d3db9b56923f47cb1863c169baf89887c1f59aca918e6a875b15fde7): Bind for 0.0.0.0:54322 failed: port is already allocated

Try stopping the running project with supabase stop --project-id reachpilot-db
Or configure a different db port in supabase\config.toml
```

Answer:

First stop any running docker containers related to Supabase by running:

```
docker stop $(docker ps -a -q --filter "name=supabase*")
```

Then try restarting the Supabase instance by running:

```
npm run db:stop
npm run db:start
```

## 2. Hot reloading doesn't work, Nothing happens when I make changes, I get an issue on startup with Localstack

Answer:

If you're on Windows, the issue may be that your file system is not mounted to the containers.

Make sure your project files are in the WSL filesystem, not in Windows.

## 3. I get an error that some variables are missing when starting the app

```
Server Error
Error: Your project's URL and Key are required to create a Supabase client!

Check your Supabase project's API settings to find these values

https://supabase.com/dashboard/project/_/settings/api
```

Answer:  
If running natively make sure `.env` file is present in the corresponding directory.  
If running using Docker, make sure `.env.docker` file is present in the corresponding directory.

Also make sure that the variables that are missing are present in the corresponding file.

## 4. I get an error that the port is already allocated

Answer:  
Try stopping and restarting the service/app that is using the port.  
Additionally, check if there are any other services outside of the project that are using the port.

## 5. I get an error when starting some of the apps/services about some missing modules or errors with modules

Answer:

1. Check if you're using the correct Node.js version specified in the readme (run `node --version` to check, as of writing it's v20.x)
2. Re-run `npm install` in the root directory

## 6. I'm getting `Module not found: Can't resolve '...'` errors

Answer:

1. Make sure that the container image is updated:
    - Stop docker compose `docker compose down`
    - Run `docker compose build`
    - Run `docker compose up`
1. Verify that the module is installed by running `npm ls <module-name>` (it should show up in the output of that command, if it doesn't install that module with `npm install <module-name>`)
1. If the module is installed, but you're still getting the error, try deleting the `node_modules` folder in the root directory and run `npm install` again
1. If the error persists, try deleting the `node_modules` and `package-lock.json` in the root and run `npm install` again
