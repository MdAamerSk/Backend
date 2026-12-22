import type { Response } from "express";
export default function sendResponse<T extends unknown>(res: Response, statusCode: number, message: string, data?: T): void;
//# sourceMappingURL=response.utils.d.ts.map