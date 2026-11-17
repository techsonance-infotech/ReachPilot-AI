import { Database } from "../../types/supabase";

type ApiTokenTable = Database["public"]["Tables"]["api_tokens"];
export type ApiTokenRow = ApiTokenTable["Row"];
export type ApiTokenInsert = ApiTokenTable["Insert"];
export type ApiTokenUpdate = ApiTokenTable["Update"];
