export function readNames(input: Buffer): Promise<{ id: number; text: string }[]>;
export function rename(input: Buffer, family: string): Promise<Buffer>;
