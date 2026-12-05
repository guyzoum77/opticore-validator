import {SValidator} from "../services/validator.service";

/**
 * Validates whether a value is a valid ISBN (either ISBN-10 or ISBN-13).
 *
 * @param value - The value to validate.
 * @returns {boolean} - True if the value is a valid ISBN, false otherwise.
 */
export function bnRule(value: any): boolean {
    // A number, array or object has no `replace` (500) or would be coerced by RegExp.test
    if (typeof value !== "string") return false;

    // Remove any potential delimiters (spaces, hyphens), then check the bare digits
    const cleanedValue: string = value.replace(/[\s-]/g, "");

    const isbn10Pattern: RegExp = /^\d{9}[\dX]$/i; // ISBN-10: 9 digits and a digit or X check character
    const isbn13Pattern: RegExp = /^\d{13}$/; // ISBN-13: 13 digits

    if (isbn10Pattern.test(cleanedValue)) {
        return SValidator.validateIsbn10(cleanedValue);
    }
    if (isbn13Pattern.test(cleanedValue)) {
        return SValidator.validateIsbn13(cleanedValue);
    }

    return false;
}
