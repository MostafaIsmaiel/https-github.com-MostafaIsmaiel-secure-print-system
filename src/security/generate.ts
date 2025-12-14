import { generateHieroglyphMark } from "./hieroglyphs.js";

export function generatePrintCode(
    jobId: string,
    user_id: string,
    printer_id: string,
): { payload: string; rawCode: string } {
    // payload زي ما هو
    const payload = `${jobId}|${user_id}|${printer_id}|${Date.now()}`;

    // الرمز الفرعوني مشتق من payload
    const hieroMark = generateHieroglyphMark(payload);

    // الكود المطبوع
    const rawCode = `${jobId}-${hieroMark}`;

    return { payload, rawCode };
}
