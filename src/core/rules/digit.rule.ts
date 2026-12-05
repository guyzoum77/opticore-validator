export function digitRule(value: any): boolean {
    if (typeof value !== "string") return false;
    return /^\d+$/.test(value);
}