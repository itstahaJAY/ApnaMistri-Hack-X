let count = 0;
export const nextId = (prefix: string) => `${prefix}-${Date.now()}-${(count += 1)}`;
