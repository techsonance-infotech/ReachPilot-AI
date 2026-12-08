import { createSupabaseServiceClient } from "@/server/services/supabase";
import { splitIntoChunks } from "@/server/utils/array";
import { executeAllSettled as _executeAllSettled } from "@/common/utils/promise";
import logger from "@/server/utils/log";
import { route } from "@/server/utils/routes";
import { ApiError } from "@/common/models/api/ApiError";
import { ImportedContactInsert, ImportedContactRow } from "@reachpilot-ai/db";
import { importContactsBody } from "@/common/models/api/lists/crud";
import { updateListRow } from "@/server/components/lists/database";
import { CsvHeader } from "@/common/models/api/lists";

export async function startImportOfContacts(
    dataArray: Record<string, unknown>[],
    headers: CsvHeader[],
    listId: string,
    workspaceId: string,
    mappedColumns: Record<
        string,
        { type: string; mapped: boolean; headerName?: string }
    >,
) {
    // Track processing status
    const errors = {
        emptyFields: 0,
        restrictedFields: 0,
        invalidRows: 0,
        errorCount: 0,
    };

    // Initialize all default columns as not mapped
    defaultColumns.forEach((column) => {
        mappedColumns[column] = { type: "default", mapped: false };
    });

    // Update which columns are actually mapped
    headers.forEach((col) => {
        if (
            col.fieldName === "skip" ||
            restrictedColumns.includes(col.fieldName)
        ) {
            return;
        }

        if (col.fieldName === "custom") {
            // For custom fields, use the original header name as the key
            mappedColumns[col.headerName] = {
                type: "custom",
                mapped: true,
                headerName: col.headerName,
            };
        } else if (defaultColumns.includes(col.fieldName)) {
            // Mark default column as mapped
            mappedColumns[col.fieldName] = {
                type: "default",
                mapped: true,
                headerName: col.headerName,
            };
        }
    });

    const importedContacts = dataArray.map((row, _rowIndex) => {
        const importedContact: ImportedContactInsert = {
            workspace_id: workspaceId,
            list_id: listId,
            custom_data: {},
        };

        let validFields = 0;

        headers.forEach((col) => {
            if (restrictedColumns.includes(col.fieldName)) {
                errors.restrictedFields++;
                return;
            }

            const value = row[col.headerName as keyof typeof row];
            // Track empty values
            if (value === undefined || value === null || value === "") {
                errors.emptyFields++;
            }

            if (col.fieldName === "custom") {
                // @ts-ignore
                importedContact.custom_data[col.headerName] = value || null;
                validFields++;
            } else {
                // @ts-ignore
                importedContact[col.fieldName] = value || null;
                validFields++;
            }
        });

        // Track rows with minimal data
        if (validFields === 0) {
            errors.invalidRows++;
        }

        return importedContact;
    });

    // Only log processing errors if there are significant issues
    if (errors.invalidRows > 0 || errors.restrictedFields > 100) {
        logger.info(`CSV contact processing completed with some issues`, {
            listId,
            totalRowsReceived: dataArray.length,
            validContactsExtracted: importedContacts.length,
            processingErrors: errors,
        });
    }

    if (importedContacts.length === 0) {
        logger.error(`No valid contacts to import`, {
            listId,
            totalRowsReceived: dataArray.length,
            errors,
        });

        throw new ApiError({
            status: 400,
            message: "No valid contacts found to import",
        });
    }
    if (importedContacts.length === 0) {
        throw new Error("No data to import");
    }

    logger.info(
        `Starting contact import with ${importedContacts.length} contacts`,
        {
            listId,
            workspaceId,
            contactCount: importedContacts.length,
        },
    );

    const supabase = createSupabaseServiceClient();

    await updateListRow({
        id: listId,
        custom_fields:
            importedContacts[0].custom_data &&
            Object.keys(importedContacts[0].custom_data).length > 0
                ? Object.keys(importedContacts[0].custom_data)
                : null,
        mapped_columns: mappedColumns,
        workspace_id: workspaceId,
    });

    const chunks = splitIntoChunks(importedContacts, 500);
    logger.info(`Split into ${chunks.length} chunks of max size 500`);

    let totalSuccessfullyUpserted = 0;
    let failedChunks = 0;
    const allInsertedContacts: ImportedContactRow[] = [];

    try {
        // Process chunks in series instead of parallel for reliability
        for (let chunkIndex = 0; chunkIndex < chunks.length; chunkIndex++) {
            const chunk = chunks[chunkIndex];

            try {
                // Only log every 5th chunk to reduce log volume
                if (chunkIndex % 5 === 0 || chunkIndex === chunks.length - 1) {
                    logger.info(
                        `Processing contact chunk ${chunkIndex + 1}/${chunks.length} with ${chunk.length} contacts`,
                    );
                }

                // Insert the contacts
                const { data: insertedContacts, error: insertError } =
                    await supabase
                        .from("imported_contacts")
                        .upsert(chunk, {
                            onConflict: "workspace_id,email,list_id",
                            ignoreDuplicates: true,
                        })
                        .select();

                if (insertError) {
                    logger.error(
                        `Failed to import contacts chunk ${chunkIndex + 1}`,
                        {
                            error: insertError,
                        },
                    );
                    throw insertError;
                }

                allInsertedContacts.push(...insertedContacts);

                // Calculate actual inserted vs skipped (no duplicates checked now)
                const skippedCount = 0;
                const actualInsertedCount = chunk.length;

                // Only log completion for every 5th chunk or the last one
                if (chunkIndex % 5 === 0 || chunkIndex === chunks.length - 1) {
                    logger.info(
                        `Successfully processed chunk ${chunkIndex + 1}/${chunks.length} - inserted ~${actualInsertedCount}, skipped ~${skippedCount}`,
                    );
                }

                totalSuccessfullyUpserted += actualInsertedCount;

                // Add a small delay between chunks to reduce database load
                if (chunkIndex < chunks.length - 1) {
                    await new Promise((resolve) => setTimeout(resolve, 100));
                }
            } catch (_error) {
                failedChunks++;
                logger.error({
                    message: `Failed import in chunk ${chunkIndex + 1}`,
                    chunkIndex: chunkIndex + 1,
                });
            }
        }

        if (failedChunks > 0) {
            logger.warn({
                message: `Completed contact import with some failures`,
                totalChunks: chunks.length,
                failedChunks,
                totalRecords: importedContacts.length,
                successfullyUpserted: totalSuccessfullyUpserted,
            });

            // Update list status to failed
            supabase
                .from("lists")
                .update({
                    import_status: "FAILED",
                    mapped_columns: mappedColumns,
                })
                .eq("id", listId);
        } else {
            logger.info({
                message: `Successfully completed contact import`,
                totalChunks: chunks.length,
                totalRecords: importedContacts.length,
                successfullyUpserted: totalSuccessfullyUpserted,
            });

            // Update list status to null (success)
            supabase
                .from("lists")
                .update({
                    import_status: null,
                    mapped_columns: mappedColumns,
                })
                .eq("id", listId);
        }

        // Log a clear summary for easy identification
        logger.info(
            `CONTACT IMPORT SUMMARY: Processed ${importedContacts.length} contacts → Imported ${totalSuccessfullyUpserted} (failed chunks: ${failedChunks})`,
        );

        return {
            success: failedChunks === 0,
            totalProcessed: importedContacts.length,
            successfullyImported: totalSuccessfullyUpserted,
            failedChunks,
            duplicatesSkipped:
                importedContacts.length -
                totalSuccessfullyUpserted -
                failedChunks * 500, // Estimate skipped duplicates
            insertedContacts: allInsertedContacts,
        };
    } catch (error) {
        logger.error({
            message: "Failed to import contacts - critical error",
            listId,
            contactCount: importedContacts.length,
        });

        // Update list status to failed
        supabase
            .from("lists")
            .update({
                import_status: "FAILED",
                mapped_columns: mappedColumns,
            })
            .eq("id", listId);

        throw error;
    }
}

export const restrictedColumns = [
    "skip",
    "workspace_id",
    "list_id",
    "created_at",
    "updated_at",
    "id",
];

// List of default columns that can be mapped
export const defaultColumns = [
    "email",
    "name",
    "first_name",
    "last_name",
    "company_name",
    "linkedin_url",
    "phone_number",
    "website_url",
    "job_title",
    "country",
];

export const POST = route<typeof importContactsBody, "id">(
    {
        auth: "required",
        roles: ["Owner", "Manager"],
        body: importContactsBody,
    },
    async function ({ params, workspace, body }) {
        const { id } = params;
        const { data, headers } = body;

        const totalRowsReceived = data.length;
        logger.info(
            `CSV contact import started - rows: ${totalRowsReceived}, headers: ${headers.length}`,
            {
                listId: id,
                workspaceId: workspace.id,
            },
        );

        // Return result from import function for better response
        const importResult = await startImportOfContacts(
            data,
            headers,
            id,
            workspace.id,
            {},
        );

        // Log final summary
        logger.info(
            `CONTACT IMPORT COMPLETE: Received ${totalRowsReceived} rows → Processed ${data.length} contacts → Imported ${importResult.successfullyImported} contacts (${importResult.duplicatesSkipped || 0} duplicates skipped)`,
        );

        // Return summary data that can be shown to user
        return {
            totalRowsReceived,
            validContactsExtracted: data.length,
            successfullyImported: importResult.successfullyImported,
            duplicatesSkipped: importResult.duplicatesSkipped || 0,
            status: importResult.success ? "success" : "partial_failure",
        };
    },
);
