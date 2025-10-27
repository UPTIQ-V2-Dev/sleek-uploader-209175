import { uploadController } from '../../controllers/index.ts';
import auth from '../../middlewares/auth.ts';
import validate from '../../middlewares/validate.ts';
import { uploadValidation } from '../../validations/index.ts';
import express from 'express';

const router = express.Router();

/**
 * @swagger
 * /file/{fileId}:
 *   get:
 *     summary: Get file metadata and download URL
 *     description: Get file metadata and generate a download URL for the specified file
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: fileId
 *         required: true
 *         schema:
 *           type: string
 *         description: File ID
 *     responses:
 *       200:
 *         description: File metadata
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Upload'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/:fileId', auth('getFiles'), validate(uploadValidation.getFile), uploadController.getFile);

/**
 * @swagger
 * /file/{fileId}/download:
 *   get:
 *     summary: Download file
 *     description: Redirect to download URL for the specified file
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: fileId
 *         required: true
 *         schema:
 *           type: string
 *         description: File ID
 *     responses:
 *       302:
 *         description: Redirect to download URL
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/:fileId/download', auth('getFiles'), validate(uploadValidation.getFile), uploadController.downloadFile);

/**
 * @swagger
 * /file/{fileId}:
 *   delete:
 *     summary: Delete file
 *     description: Delete a file from storage and remove its database record
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: fileId
 *         required: true
 *         schema:
 *           type: string
 *         description: File ID
 *     responses:
 *       204:
 *         description: File deleted successfully
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.delete('/:fileId', auth('manageFiles'), validate(uploadValidation.deleteFile), uploadController.deleteFile);

export default router;
