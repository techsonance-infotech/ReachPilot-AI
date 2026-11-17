import { Task } from "graphile-worker";
import { scanCompletedContacts } from "./controller";

export const scanCompletedContactsTask: Task = async () => {
    await scanCompletedContacts();
};
