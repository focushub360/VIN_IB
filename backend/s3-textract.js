// s3-textract.js
// AWS S3 + Amazon Textract async text extraction for PDFs.
// Uses the AWS SDK v3 default credential provider chain
// (picks up `aws configure` locally, IAM role on EC2 — no keys in .env).

const { S3Client, PutObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3');
const {
    TextractClient,
    StartDocumentTextDetectionCommand,
    GetDocumentTextDetectionCommand
} = require('@aws-sdk/client-textract');
const crypto = require('crypto');

const REGION = process.env.AWS_REGION || 'ap-south-1';
const BUCKET = process.env.AWS_S3_BUCKET;

// Default credential chain — no hardcoded keys.
const s3 = new S3Client({ region: REGION });
const textract = new TextractClient({ region: REGION });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Upload a PDF buffer to S3 and return its key.
 * Throws on any failure (caller treats as AWS failure → Gemini fallback).
 */
async function uploadPdfToS3(buffer, originalName = 'document.pdf') {
    if (!BUCKET) throw new Error('AWS_S3_BUCKET is not configured');
    const safe = String(originalName).replace(/[^a-zA-Z0-9._-]/g, '_').slice(-80);
    const key = `eqms-textract/${Date.now()}-${crypto.randomBytes(6).toString('hex')}-${safe}`;
    await s3.send(new PutObjectCommand({
        Bucket: BUCKET,
        Key: key,
        Body: buffer,
        ContentType: 'application/pdf'
    }));
    return key;
}

async function deleteS3Object(key) {
    if (!BUCKET || !key) return;
    try {
        await s3.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: key }));
    } catch (e) {
        console.warn('S3 cleanup warning:', e.message);
    }
}

/**
 * Run async Textract TextDetection on an S3 PDF object.
 * Polls GetDocumentTextDetection until SUCCEEDED/FAILED or timeout.
 * Returns { text, pages: string[], pageCount }.
 */
async function runTextractTextDetection(s3Key, {
    pollMs = 2000,
    maxWaitMs = 180000 // 3 min hard cap — prevents infinite polling
} = {}) {
    const start = await textract.send(new StartDocumentTextDetectionCommand({
        DocumentLocation: { S3Object: { Bucket: BUCKET, Name: s3Key } }
    }));
    const jobId = start.JobId;
    if (!jobId) throw new Error('Textract did not return a JobId');

    const deadline = Date.now() + maxWaitMs;
    let status = 'IN_PROGRESS';
    let backoff = pollMs;

    while (status === 'IN_PROGRESS' || status === 'PARTIAL_SUCCESS') {
        if (Date.now() > deadline) throw new Error('Textract polling timed out');
        await sleep(backoff);
        // gentle exponential backoff, capped at 10s (handles throttling)
        backoff = Math.min(Math.floor(backoff * 1.5), 10000);

        let resp;
        try {
            resp = await textract.send(new GetDocumentTextDetectionCommand({ JobId: jobId }));
        } catch (e) {
            // Throttling / transient — keep polling within deadline
            if (/Throttl|ProvisionedThroughput|Timeout/i.test(e.name || e.message || '')) {
                continue;
            }
            throw e;
        }
        status = resp.JobStatus;

        if (status === 'FAILED') {
            throw new Error(`Textract job failed: ${resp.StatusMessage || 'unknown'}`);
        }
        if (status === 'SUCCEEDED') {
            // First page already came back; paginate the rest.
            const pageMap = new Map();
            const collect = (blocks) => {
                for (const b of blocks || []) {
                    if (b.BlockType === 'LINE' && b.Text) {
                        const p = b.Page || 1;
                        if (!pageMap.has(p)) pageMap.set(p, []);
                        pageMap.get(p).push(b.Text);
                    }
                }
            };
            collect(resp.Blocks);

            let nextToken = resp.NextToken;
            while (nextToken) {
                const more = await textract.send(new GetDocumentTextDetectionCommand({
                    JobId: jobId, NextToken: nextToken
                }));
                collect(more.Blocks);
                nextToken = more.NextToken;
            }

            const pages = [...pageMap.keys()].sort((a, b) => a - b)
                .map((p) => pageMap.get(p).join('\n'));
            const text = pages.join('\n\n--- Page Break ---\n\n').trim();
            return { text, pages, pageCount: pages.length };
        }
    }
    throw new Error(`Textract ended in unexpected state: ${status}`);
}

/**
 * Convenience: upload + detect + cleanup. Returns { text, pages, pageCount }.
 * Throws on failure so the caller can fall back to Gemini/pdf-parse.
 */
async function extractPdfTextViaTextract(buffer, originalName) {
    const key = await uploadPdfToS3(buffer, originalName);
    try {
        return await runTextractTextDetection(key);
    } finally {
        // Best-effort cleanup of the temporary S3 object.
        await deleteS3Object(key);
    }
}

module.exports = { extractPdfTextViaTextract, uploadPdfToS3, runTextractTextDetection, deleteS3Object };