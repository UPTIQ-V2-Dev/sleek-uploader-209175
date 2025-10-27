import { uploadController } from '../../controllers/index.ts';
import auth from '../../middlewares/auth.ts';
import { handleUploadError, uploadSingle } from '../../middlewares/upload.ts';
import validate from '../../middlewares/validate.ts';
import { uploadValidation } from '../../validations/index.ts';
import express from 'express';

const router = express.Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     Upload:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           description: Upload ID (CUID)
 *         filename:
 *           type: string
 *           description: Processed filename
 *         originalName:
 *           type: string
 *           description: Original filename
 *         size:
 *           type: integer
 *           description: File size in bytes
 *         mimeType:
 *           type: string
 *           description: File MIME type
 *         url:
 *           type: string
 *           description: File access URL
 *         uploadedAt:
 *           type: string
 *           format: date-time
 *           description: Upload timestamp
 *         userId:
 *           type: integer
 *           description: ID of user who uploaded the file
 *       example:
 *         id: "clh123abc456"
 *         filename: "document-123.pdf"
 *         originalName: "document.pdf"
 *         size: 2048576
 *         mimeType: "application/pdf"
 *         url: "/api/file/clh123abc456"
 *         uploadedAt: "2025-10-27T12:00:00Z"
 *         userId: 1
 */

/**
 * @swagger
 * /upload:
 *   post:
 *     summary: Upload a file
 *     description: Upload a file to cloud storage. Supports images (JPEG, JPG, PNG, GIF, WebP) and PDF files up to 5MB.
 *     tags: [Upload]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: File to upload (max 5MB)
 *             required:
 *               - file
 *     responses:
 *       201:
 *         description: File uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Upload'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       413:
 *         $ref: '#/components/responses/PayloadTooLarge'
 *       415:
 *         $ref: '#/components/responses/UnsupportedMediaType'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.post(
    '/',
    auth('uploadFiles'),
    uploadSingle,
    handleUploadError,
    validate(uploadValidation.uploadFile),
    uploadController.uploadFile
);

/**
 * @swagger
 * /upload/my-files:
 *   get:
 *     summary: Get user's uploaded files
 *     description: Retrieve a paginated list of files uploaded by the current user
 *     tags: [Upload]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Number of files per page
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [uploadedAt, filename, size]
 *           default: uploadedAt
 *         description: Sort field
 *       - in: query
 *         name: sortType
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *         description: Sort direction
 *     responses:
 *       200:
 *         description: List of user's files
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Upload'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/my-files', auth('getFiles'), validate(uploadValidation.getUserUploads), uploadController.getUserUploads);

export default router;
