export function divisibleByRule(value: any, divisor: number): boolean {
    if (typeof value !== 'number' && typeof value !== 'string') return false;

    // A string must be a plain decimal number as a whole: parseFloat alone accepted "10abc" as 10
    if (typeof value === 'string' && !/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(value.trim())) return false;

    const num: number = Number(value);

    // Ensure the value and divisor are valid, finite numbers
    if (typeof divisor !== 'number' || !Number.isFinite(num) || !Number.isFinite(divisor) || divisor === 0) {
        return false;
    }

    // Check divisibility
    return num % divisor === 0;
}