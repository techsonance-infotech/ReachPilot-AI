import { Task } from "graphile-worker";
import { processVisitorListWorkflow } from "./controller";

export interface ProcessVisitorListWorkflowPayload {
    contactId: string;
    visitorListId: string;
    workspaceId: string;
    addedTime: Date;
}

export const processVisitorListWorkflowTask: Task = async (payload) => {
    const { contactId, visitorListId, workspaceId, addedTime } =
        payload as ProcessVisitorListWorkflowPayload;

    await processVisitorListWorkflow({
        contactId,
        visitorListId,
        workspaceId,
        addedTime: new Date(addedTime),
    });
};
