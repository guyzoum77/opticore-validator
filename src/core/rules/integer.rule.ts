export function integerRule(value: any): boolean {
    // Number.isInteger accepts 1e300 and other values past 2^53 that have lost their precision
    return Number.isSafeInteger(value);
}