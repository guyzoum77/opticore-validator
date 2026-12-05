export function passwordRule(value: any): boolean {
    if (typeof value !== "string") return false;
    // 8 to 128 characters of any kind (special characters and spaces are allowed, they make a password stronger),
    // with at least one letter and one digit. The upper bound keeps hashing cost bounded.
    if (value.length < 8 || value.length > 128) return false;

    return /[A-Za-z]/.test(value) && /\d/.test(value);
}
  