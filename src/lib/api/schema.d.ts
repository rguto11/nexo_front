/**
 * GENERATED FILE. Do not edit by hand.
 * Run `npm run gen:types` after the back end's API contract changes.
 */

export interface paths {
    "/admin/ping": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Admin Ping */
        get: operations["admin_ping"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Me */
        get: operations["me"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/sessions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Create Session */
        post: operations["create_session"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/sessions/{session_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Discard Session */
        delete: operations["discard_session"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/sessions/{session_id}/clarifications/{clarification_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Answer Clarification */
        put: operations["answer_clarification"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/sessions/{session_id}/file": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Upload File */
        post: operations["upload_file"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/sessions/{session_id}/profile": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get Profile */
        get: operations["get_profile"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/sessions/{session_id}/recommendations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Use Recommendations */
        post: operations["use_recommendations"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/sessions/{session_id}/sheet": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Choose Sheet */
        post: operations["choose_sheet"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/sessions/{session_id}/treatments/{treatment_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Apply Treatment */
        put: operations["apply_treatment"];
        post?: never;
        /** Undo Treatment */
        delete: operations["undo_treatment"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/sessions/{session_id}/treatments/{treatment_id}/postpone": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Postpone Treatment */
        post: operations["postpone_treatment"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/sessions/{session_id}/understanding": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get Understanding */
        get: operations["get_understanding"];
        put?: never;
        /** Understand File */
        post: operations["understand_file"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/health": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Health */
        get: operations["health"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/login": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Login */
        post: operations["login"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        /**
         * AdminPingResponse
         * @description Placeholder answer that proves the `/admin` group is separated.
         */
        AdminPingResponse: {
            /** Ok */
            ok: boolean;
        };
        /**
         * ApiError
         * @description The body of every error the API raises on purpose.
         */
        ApiError: {
            /**
             * Code
             * @enum {string}
             */
            code: "unauthorized" | "forbidden" | "invalid_key" | "login_disabled" | "too_large" | "bad_format" | "empty" | "unreadable" | "session_not_found" | "unknown_sheet" | "no_pending_file" | "no_dataset" | "internal_error" | "not_understood" | "unknown_item" | "unknown_option";
            /**
             * Message
             * @description Message for the user, in Brazilian Portuguese.
             */
            message: string;
        };
        /**
         * Clarification
         * @description A question for the person. `id` is `role:<column>` or `date:<column>`.
         */
        Clarification: {
            /** Answer Option Id */
            answer_option_id: string | null;
            /** Body */
            body: string;
            /** Columns */
            columns: string[];
            /** Id */
            id: string;
            /**
             * Kind
             * @enum {string}
             */
            kind: "column_role" | "date_format";
            /** Options */
            options: components["schemas"]["ClarificationOption"][];
            /**
             * Reason
             * @description Why it is recommended. Null when there is no recommendation.
             */
            reason: string | null;
            /**
             * Recommended Option Id
             * @description Null when nothing recommends an option.
             */
            recommended_option_id: string | null;
            /**
             * Status
             * @enum {string}
             */
            status: "open" | "answered";
            /** Title */
            title: string;
        };
        /** ClarificationOption */
        ClarificationOption: {
            /** Description */
            description: string;
            /** Id */
            id: string;
            /** Label */
            label: string;
        };
        /**
         * ColumnInfo
         * @description What the profile knows about a column. Structure and counts only, never a cell value.
         */
        ColumnInfo: {
            /** Display Name */
            display_name: string;
            /**
             * Inferred Type
             * @description integer, decimal, text, category, date, datetime, boolean, identifier or unknown.
             */
            inferred_type: string;
            /** Name */
            name: string;
            /** Null Count */
            null_count: number;
            /** Null Ratio */
            null_ratio: number;
            /**
             * Read As Number From Text
             * @description True when the file had this column as text (like 1.234,56) and it was read as numbers.
             * @default false
             */
            read_as_number_from_text: boolean;
            /** Unique Count */
            unique_count: number;
        };
        /** HTTPValidationError */
        HTTPValidationError: {
            /** Detail */
            detail?: components["schemas"]["ValidationError"][];
        };
        /** HealthResponse */
        HealthResponse: {
            /**
             * Status
             * @constant
             */
            status: "ok";
        };
        /**
         * LoginRequest
         * @description The development key typed on the login screen.
         */
        LoginRequest: {
            /** Key */
            key: string;
        };
        /** LoginResponse */
        LoginResponse: {
            /**
             * Role
             * @enum {string}
             */
            role: "user" | "admin";
            /** Token */
            token: string;
        };
        /** MeResponse */
        MeResponse: {
            /**
             * Role
             * @enum {string}
             */
            role: "user" | "admin";
        };
        /**
         * OptionChoice
         * @description The option the person picked for a question or a treatment.
         */
        OptionChoice: {
            /** Option Id */
            option_id: string;
        };
        /** ProfileResponse */
        ProfileResponse: {
            /** Column Count */
            column_count: number;
            /** Columns */
            columns: components["schemas"]["ColumnInfo"][];
            /** Row Count */
            row_count: number;
            /** Sheet Name */
            sheet_name: string | null;
            /** Source Name */
            source_name: string;
            /**
             * Source Type
             * @enum {string}
             */
            source_type: "csv" | "xlsx";
            /**
             * Summary
             * @description One sentence about the data, in Brazilian Portuguese.
             */
            summary: string;
        };
        /** RecommendationsResponse */
        RecommendationsResponse: {
            understanding: components["schemas"]["UnderstandingResponse"];
            /** Used */
            used: components["schemas"]["UsedRecommendation"][];
        };
        /** SessionCreated */
        SessionCreated: {
            /**
             * Session Id
             * @description Unguessable id; send it in the path of the other session routes.
             */
            session_id: string;
        };
        /** SheetChoice */
        SheetChoice: {
            /** Sheet Name */
            sheet_name: string;
        };
        /**
         * SheetInfo
         * @description One sheet with data, offered when an Excel file has several.
         */
        SheetInfo: {
            /** Column Count */
            column_count: number;
            /**
             * Looks Like Data
             * @description True for exactly one sheet: the fullest one. Only a suggestion.
             */
            looks_like_data: boolean;
            /** Name */
            name: string;
            /** Row Count */
            row_count: number;
        };
        /**
         * Suggestion
         * @description A first question to ask, built from the roles of the columns.
         */
        Suggestion: {
            /** Id */
            id: string;
            /** Label */
            label: string;
            /**
             * Question
             * @description A ready sentence the chat can send as a message.
             */
            question: string;
        };
        /**
         * Treatment
         * @description A fix the system proposes. `id` is `<issue>:<column>`; `duplicates` has no column.
         */
        Treatment: {
            /** Affected Rows */
            affected_rows: number;
            /** Applied Option Id */
            applied_option_id: string | null;
            /** Columns */
            columns: string[];
            /** Id */
            id: string;
            /** Impact Summary */
            impact_summary: string;
            /**
             * Issue
             * @enum {string}
             */
            issue: "nulls" | "outliers" | "duplicates" | "invalid_dates";
            /** Options */
            options: components["schemas"]["TreatmentOption"][];
            /**
             * Recommended Option Id
             * @description Always an option that changes no data.
             */
            recommended_option_id: string;
            /**
             * Status
             * @enum {string}
             */
            status: "pending" | "postponed" | "applied";
            /** Title */
            title: string;
        };
        /** TreatmentOption */
        TreatmentOption: {
            /** Description */
            description: string;
            /** Id */
            id: string;
            /** Label */
            label: string;
            /**
             * Operation
             * @description The operation it runs, from a closed list. `none` changes nothing.
             */
            operation: string;
        };
        /** UnderstandingColumn */
        UnderstandingColumn: {
            /**
             * Confidence
             * @enum {string}
             */
            confidence: "high" | "medium" | "low";
            /** Display Name */
            display_name: string;
            /** Name */
            name: string;
            /**
             * Role
             * @enum {string}
             */
            role: "metric" | "dimension" | "datetime" | "identifier" | "unknown";
            /**
             * Role Label
             * @description The role in Brazilian Portuguese: Valor, Categoria, Data, Código.
             */
            role_label: string;
            /**
             * Why
             * @description One sentence, in Brazilian Portuguese, on why the column has this role.
             */
            why: string;
        };
        /** UnderstandingResponse */
        UnderstandingResponse: {
            /**
             * Ai Status
             * @enum {string}
             */
            ai_status: "not_needed" | "used" | "unavailable";
            /** Clarifications */
            clarifications: components["schemas"]["Clarification"][];
            /** Columns */
            columns: components["schemas"]["UnderstandingColumn"][];
            /** Dataset Id */
            dataset_id: string;
            /**
             * Llm Calls
             * @description 0 or 1. Only the first understanding of a file can call the model.
             */
            llm_calls: number;
            /** Suggestions */
            suggestions: components["schemas"]["Suggestion"][];
            /** Treatments */
            treatments: components["schemas"]["Treatment"][];
            working: components["schemas"]["WorkingCopyInfo"];
        };
        /**
         * UploadResponse
         * @description `ready` carries the profile; `needs_sheet` carries the sheets to choose from.
         */
        UploadResponse: {
            profile?: components["schemas"]["ProfileResponse"] | null;
            /** Sheets */
            sheets?: components["schemas"]["SheetInfo"][];
            /**
             * Status
             * @enum {string}
             */
            status: "ready" | "needs_sheet";
        };
        /** UsedRecommendation */
        UsedRecommendation: {
            /** Id */
            id: string;
            /**
             * Kind
             * @enum {string}
             */
            kind: "column_role" | "date_format" | "treatment";
            /**
             * Label
             * @description The option that was used, in Brazilian Portuguese.
             */
            label: string;
        };
        /** ValidationError */
        ValidationError: {
            /** Context */
            ctx?: Record<string, never>;
            /** Input */
            input?: unknown;
            /** Location */
            loc: (string | number)[];
            /** Message */
            msg: string;
            /** Error Type */
            type: string;
        };
        /** WorkingCopyInfo */
        WorkingCopyInfo: {
            /**
             * Hash
             * @description Same decisions, same hash. With no decision it is the dataset id.
             */
            hash: string;
            /** Row Count */
            row_count: number;
            /** Treatments Applied */
            treatments_applied: number;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    admin_ping: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminPingResponse"];
                };
            };
            /** @description Missing, invalid or expired token. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description The role is not allowed here. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
        };
    };
    me: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MeResponse"];
                };
            };
            /** @description Missing, invalid or expired token. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description The role is not allowed here. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
        };
    };
    create_session: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SessionCreated"];
                };
            };
            /** @description Missing, invalid or expired token. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description The role is not allowed here. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
        };
    };
    discard_session: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Missing, invalid or expired token. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description The role is not allowed here. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description The session does not exist (any more). */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    answer_clarification: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
                clarification_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OptionChoice"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UnderstandingResponse"];
                };
            };
            /** @description Missing, invalid or expired token. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description The role is not allowed here. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description The session does not exist, it has no file yet (`no_dataset`), or the question or treatment does not exist (`unknown_item`). */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description The file was not understood yet (`not_understood`). */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description The option is not one of the options offered (`unknown_option`). */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
        };
    };
    upload_file: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": {
                    /** Format: binary */
                    file: string;
                };
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UploadResponse"];
                };
            };
            /** @description Missing, invalid or expired token. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description The role is not allowed here. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description The session does not exist (any more). */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description The file is over the size limit. */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description The file is not a CSV or an XLSX. */
            415: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description The file has no data, cannot be read, or the sheet is unknown. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
        };
    };
    get_profile: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProfileResponse"];
                };
            };
            /** @description Missing, invalid or expired token. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description The role is not allowed here. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description The session does not exist (any more). */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    use_recommendations: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RecommendationsResponse"];
                };
            };
            /** @description Missing, invalid or expired token. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description The role is not allowed here. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description The session does not exist, it has no file yet (`no_dataset`), or the question or treatment does not exist (`unknown_item`). */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description The file was not understood yet (`not_understood`). */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    choose_sheet: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SheetChoice"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UploadResponse"];
                };
            };
            /** @description Missing, invalid or expired token. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description The role is not allowed here. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description The session does not exist (any more). */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description No file is waiting for a sheet. */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description The file is over the size limit. */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description The file is not a CSV or an XLSX. */
            415: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description The file has no data, cannot be read, or the sheet is unknown. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
        };
    };
    apply_treatment: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
                treatment_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OptionChoice"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UnderstandingResponse"];
                };
            };
            /** @description Missing, invalid or expired token. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description The role is not allowed here. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description The session does not exist, it has no file yet (`no_dataset`), or the question or treatment does not exist (`unknown_item`). */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description The file was not understood yet (`not_understood`). */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description The option is not one of the options offered (`unknown_option`). */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
        };
    };
    undo_treatment: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
                treatment_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UnderstandingResponse"];
                };
            };
            /** @description Missing, invalid or expired token. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description The role is not allowed here. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description The session does not exist, it has no file yet (`no_dataset`), or the question or treatment does not exist (`unknown_item`). */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description The file was not understood yet (`not_understood`). */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    postpone_treatment: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
                treatment_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UnderstandingResponse"];
                };
            };
            /** @description Missing, invalid or expired token. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description The role is not allowed here. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description The session does not exist, it has no file yet (`no_dataset`), or the question or treatment does not exist (`unknown_item`). */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description The file was not understood yet (`not_understood`). */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_understanding: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UnderstandingResponse"];
                };
            };
            /** @description Missing, invalid or expired token. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description The role is not allowed here. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description The session does not exist, it has no file yet (`no_dataset`), or the question or treatment does not exist (`unknown_item`). */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description The file was not understood yet (`not_understood`). */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    understand_file: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UnderstandingResponse"];
                };
            };
            /** @description Missing, invalid or expired token. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description The role is not allowed here. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description The session does not exist, it has no file yet (`no_dataset`), or the question or treatment does not exist (`unknown_item`). */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    health: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HealthResponse"];
                };
            };
        };
    };
    login: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LoginRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LoginResponse"];
                };
            };
            /** @description The key is not valid. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
            /** @description No development key is configured. */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
        };
    };
}
