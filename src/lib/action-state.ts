export type ActionState = { ok: boolean; message: string };
export const fail = (message: string): ActionState => ({ ok: false, message });
export const done = (message: string): ActionState => ({ ok: true, message });
