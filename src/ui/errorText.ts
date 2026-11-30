/** The message of anything thrown (workers post it back to the page as text). */
export const errorText = (err: unknown): string => (err instanceof Error ? err.message : String(err));
