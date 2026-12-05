/**
 * Names that must never become an object-literal key in a generated schema: `__proto__` replaces the prototype of
 * the schema object instead of declaring a field (its rules would silently never run), and `constructor` /
 * `prototype` shadow members every object relies on.
 */
const RESERVED_NAMES: ReadonlySet<string> = new Set(["__proto__", "constructor", "prototype"]);

/**
 * Returns an error message when `name` cannot be written as a field (or schema) name in the generated validator
 * file, `undefined` when it can. Only plain JavaScript identifiers are accepted: the name is emitted as is in
 * TypeScript source, so anything else (quotes, brackets, newlines…) could inject code into the generated file.
 *
 * @param name
 */
export function identifierError(name: string): string | undefined {
    if (!/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(name)) {
        return `"${name}" is not a valid identifier (letters, digits, _ and $, not starting with a digit).`;
    }
    if (RESERVED_NAMES.has(name)) {
        return `"${name}" is a reserved name and cannot be used.`;
    }

    return undefined;
}
