import type { Request, Response, NextFunction } from "opticore-express";
import { ResponseHandler, HttpStatusCode } from "opticore-http-response";
import { Validator } from "../validator.core";
import { ValidationResultInterface } from "../interfaces/validationResult.interface";
import { ValidationSchemaInterface } from "../interfaces/validationSchema.interface";
import { EnumWhitelist } from "../types/enumWhitelist.type";
import { pushError, readField } from "../../utils/safeAccess.utils";

export interface ValidateOptions {
    apiVersion?: string;
    onValidationFailed?: (context: { method: string; url: string; errors: ValidationResultInterface }) => void;
    /**
     * Reject the request (400) when `req.body` carries a field that is neither in the schema nor in the enum
     * whitelist. Guards against mass assignment when the body is handed to `create`/`update` as is. Off by default.
     */
    forbidUnknown?: boolean;
    /**
     * Remove from `req.body` every field that is neither in the schema nor in the enum whitelist, once validation
     * has passed, so the controller only receives validated fields. Ignored when `forbidUnknown` is set. Off by default.
     */
    stripUnknown?: boolean;
}

/**
 * validate — Express middleware factory that runs `req.body` through a
 * ValidationSchemaInterface (plus an optional EnumWhitelist for closed
 * enums) and short-circuits with 400 + field errors before the request
 * reaches the controller.
 *
 * By default the Validator core runs every rule of every field, absent or not,
 * so a schema entry for an optional field (no `required` rule) would still fail
 * on `undefined`. To keep schemas expressing "if present, must look like this",
 * this middleware validates with `skipAbsentOptional`: fields missing from the
 * payload are skipped unless the schema marks them `required`. The same rule
 * applies to the enum whitelist.
 *
 * Fields the schema does not know are let through by default (backward compatible). Set `forbidUnknown` to answer
 * 400 for them, or `stripUnknown` to remove them from `req.body` before the controller runs.
 */
export function validate(
    schema: ValidationSchemaInterface,
    enums: EnumWhitelist = {},
    options: ValidateOptions = {},
) {
    return (req: Request, res: Response, next: NextFunction): void => {
        const data: any = req.body ?? {};
        const errors: ValidationResultInterface = new Validator(schema).validate(data, { skipAbsentOptional: true });

        for (const field of Object.keys(enums)) {
            const allowedValues = enums[field] as readonly string[];
            const value = readField(data, field);
            if (value === undefined || allowedValues.includes(value)) {
                continue;
            }
            pushError(errors, field, `Field ${field} must be one of: ${allowedValues.join(", ")}.`);
        }

        const known = (field: string): boolean => Object.hasOwn(schema, field) || Object.hasOwn(enums, field);
        const unknownFields: string[] = data !== null && typeof data === "object" && !Array.isArray(data)
            ? Object.keys(data).filter((field: string): boolean => !known(field))
            : [];

        if (options.forbidUnknown) {
            for (const field of unknownFields) {
                pushError(errors, field, `Field ${field} is not allowed.`);
            }
        }

        if (Object.keys(errors).length > 0) {
            options.onValidationFailed?.({ method: req.method, url: req.originalUrl, errors });

            res.status(HttpStatusCode.BAD_REQUEST).json(
                ResponseHandler.error(
                    "Validation failed",
                    HttpStatusCode.BAD_REQUEST,
                    errors,
                    options.apiVersion ?? null,
                ),
            );
            return;
        }

        if (options.stripUnknown && !options.forbidUnknown) {
            for (const field of unknownFields) {
                delete data[field];
            }
        }

        next();
    };
}
