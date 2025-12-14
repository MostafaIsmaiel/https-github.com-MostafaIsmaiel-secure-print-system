import crypto from "crypto";

const HIEROGLYPHS = {
    A: ["𓂀", "𓁶", "𓆣"],
    B: ["𓇳", "𓇯", "𓇼"],
    C: ["𓆰", "𓊪", "𓋴"],
    D: ["𓄿", "𓅓", "𓏏"],
};

export function generateHieroglyphMark(input: string): string {
    const hash = crypto.createHash("sha256").update(input).digest();

    return (
        HIEROGLYPHS.A[hash[0] % HIEROGLYPHS.A.length] +
        HIEROGLYPHS.B[hash[1] % HIEROGLYPHS.B.length] +
        HIEROGLYPHS.C[hash[2] % HIEROGLYPHS.C.length] +
        HIEROGLYPHS.D[hash[3] % HIEROGLYPHS.D.length]
    );
}
