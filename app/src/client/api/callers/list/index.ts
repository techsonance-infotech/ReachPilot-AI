import apiClient from "@/client/services/api";
import { ListRow } from "@reachpilot-ai/db";

export async function getListByName(name: string) {
    const lists = await apiClient.get<ListRow[]>(`/lists?name=${name}`);

    return lists.find((list) => list.name === name);
}
