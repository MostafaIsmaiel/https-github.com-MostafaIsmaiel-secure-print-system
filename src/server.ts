import "dotenv/config";
import express, { type Request, type Response } from "express";
import cors from "cors";
import { pool } from "./db.js";
import { v4 as uuidv4 } from "uuid";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { signPayload, verifySignature } from "./security/signer.js";
import { generateHieroglyphMark } from "./security/hieroglyphs.js";

// Load private key from file
const privateKeyPath = path.join(process.cwd(), "keys", "private.pem");
const PRIVATE_KEY = fs.existsSync(privateKeyPath)
    ? fs.readFileSync(privateKeyPath, "utf-8")
    : process.env.MOCK_PRIVATE_KEY?.replace(/\\n/g, "\n") || "";

// Load public key from file
const publicKeyPath = path.join(process.cwd(), "keys", "public.pem");
const PUBLIC_KEY = fs.existsSync(publicKeyPath)
    ? fs.readFileSync(publicKeyPath, "utf-8")
    : process.env.MOCK_PUBLIC_KEY?.replace(/\\n/g, "\n") || "";

const app = express();
app.use(cors());
app.use(express.json());

// Generate Secure Print Code

app.post("/generate", async (req, res) => {
    try {
        const { user_id, printer_id } = req.body;

        if (!user_id || !printer_id) {
            return res
                .status(400)
                .json({ error: "user_id and printer_id are required" });
        }

        const jobId = uuidv4();

        // الكود الأساسي
        const baseCode = `${jobId}:${user_id}:${printer_id}`;

        // الرمز الفرعوني
        const hieroglyph = generateHieroglyphMark(baseCode);

        // الكود اللي هيتطبع
        const printedCode = `${jobId}-${hieroglyph}`;

        // Payload للتوقيع
        const payload = `${jobId}|${user_id}|${printer_id}|${Date.now()}`;

        // التوقيع الرقمي
        if (!PRIVATE_KEY) {
            return res.status(500).json({
                error: "Private key not configured. Run: npx tsx scripts/generate-keys.ts",
            });
        }
        const signature = signPayload(payload, PRIVATE_KEY);

        // hash للتخزين
        const jobHash = crypto
            .createHash("sha256")
            .update(printedCode)
            .digest("hex");

        await pool.query(
            `INSERT INTO print_jobs
         (id, user_id, printer_id, job_hash, printed_code, printed_at, payload, signature)
         VALUES ($1,$2,$3,$4,$5,NOW(),$6,$7)`,
            [
                jobId,
                user_id,
                printer_id,
                jobHash,
                printedCode,
                payload,
                signature,
            ],
        );

        res.json({
            printed_code: printedCode,
            signature,
        });
    } catch (error) {
        console.error("Error generating print code:", error);
        res.status(500).json({ error: "Failed to generate print code" });
    }
});

// Verify Secure Print Code
app.post("/verify", async (req, res) => {
    try {
        const { printed_code } = req.body;

        if (!printed_code || typeof printed_code !== "string") {
            return res.status(400).json({
                error: "printed_code is required and must be a string",
            });
        }

        const [jobId, receivedHieroglyph] = printed_code.split("-");

        if (!jobId || !receivedHieroglyph) {
            return res
                .status(400)
                .json({ valid: false, reason: "Invalid format" });
        }

        // Hash للبحث
        const jobHash = crypto
            .createHash("sha256")
            .update(printed_code)
            .digest("hex");

        const result = await pool.query(
            `SELECT 
                pj.payload,
                pj.signature,
                pj.printed_at,
                u.full_name,
                p.printer_name
            FROM print_jobs pj
            JOIN users u ON pj.user_id = u.id
            JOIN printers p ON pj.printer_id = p.id
            WHERE pj.job_hash = $1`,
            [jobHash],
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                valid: false,
                message: "❌ Fake Print (code not found)",
            });
        }

        const job = result.rows[0];

        // Check if payload and signature exist (for backwards compatibility)
        if (!job.payload || !job.signature) {
            return res.status(400).json({
                valid: false,
                message: "⚠️ Legacy record without signature (cannot verify)",
            });
        }

        // التحقق من التوقيع الرقمي
        if (!PUBLIC_KEY) {
            return res.status(500).json({
                error: "Public key not configured",
            });
        }

        const isValidSignature = verifySignature(
            job.payload,
            job.signature,
            PUBLIC_KEY,
        );

        if (!isValidSignature) {
            return res.status(403).json({
                valid: false,
                message: "❌ Tampered Print (invalid signature)",
            });
        }

        // تحديث حالة التحقق
        await pool.query(
            `UPDATE print_jobs SET verified = true WHERE job_hash = $1`,
            [jobHash],
        );

        res.json({
            valid: true,
            message: "✅ Authentic Print",
            data: {
                printed_at: job.printed_at,
                full_name: job.full_name,
                printer_name: job.printer_name,
            },
        });
    } catch (error) {
        console.error("Error verifying print code:", error);
        res.status(500).json({
            error: "Failed to verify print code",
            details: error instanceof Error ? error.message : String(error),
        });
    }
});

app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});
