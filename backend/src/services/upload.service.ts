import prisma from '../client.ts';
import { Upload } from '../generated/prisma/index.js';
import { getInstance as getStorageInstance } from '../storage/index.ts';
import ApiError from '../utils/ApiError.ts';
import httpStatus from 'http-status';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

// File upload constants from API specification
export const ALLOWED_MIME_TYPES = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/webp',
    'application/pdf'
];

export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB in bytes

/**
 * Upload a file to cloud storage and create upload record
 * @param {Express.Multer.File} file - The uploaded file
 * @param {number} userId - The user ID who uploaded the file
 * @returns {Promise<Upload>}
 */
const uploadFile = async (file: Express.Multer.File, userId: number): Promise<Upload> => {
    // Validate file type
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
        throw new ApiError(httpStatus.UNSUPPORTED_MEDIA_TYPE, 'Unsupported file type');
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
        throw new ApiError(httpStatus.REQUEST_ENTITY_TOO_LARGE, 'File size exceeds 5MB limit');
    }

    try {
        const storage = getStorageInstance();
        const fileExtension = path.extname(file.originalname);
        const filename = `${uuidv4()}${fileExtension}`;
        const destinationKey = `uploads/${userId}/${filename}`;

        // Upload file to storage
        await storage.uploadData({
            data: file.buffer,
            destinationKey,
            contentType: file.mimetype
        });

        // Create database record with placeholder URL
        const upload = await prisma.upload.create({
            data: {
                filename,
                originalName: file.originalname,
                size: file.size,
                mimeType: file.mimetype,
                url: '/api/file/placeholder', // Will be updated with actual ID
                userId
            }
        });

        // Update URL with actual upload ID
        const updatedUpload = await prisma.upload.update({
            where: { id: upload.id },
            data: { url: `/api/file/${upload.id}` }
        });

        return updatedUpload;
    } catch (error) {
        if (error instanceof ApiError) {
            throw error;
        }
        throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, 'File upload failed');
    }
};

/**
 * Get upload by ID
 * @param {string} uploadId - The upload ID
 * @param {number} userId - The user ID (for permission check)
 * @returns {Promise<Upload | null>}
 */
const getUploadById = async (uploadId: string, userId?: number): Promise<Upload | null> => {
    const whereClause: any = { id: uploadId };

    // If userId is provided, restrict to user's own uploads
    if (userId) {
        whereClause.userId = userId;
    }

    return await prisma.upload.findFirst({
        where: whereClause
    });
};

/**
 * Get uploads by user ID with pagination
 * @param {number} userId - The user ID
 * @param {Object} options - Query options
 * @returns {Promise<Upload[]>}
 */
const getUserUploads = async (
    userId: number,
    options: {
        limit?: number;
        page?: number;
        sortBy?: string;
        sortType?: 'asc' | 'desc';
    } = {}
): Promise<Upload[]> => {
    const page = options.page ?? 1;
    const limit = options.limit ?? 10;
    const sortBy = options.sortBy ?? 'uploadedAt';
    const sortType = options.sortType ?? 'desc';

    return await prisma.upload.findMany({
        where: { userId },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { [sortBy]: sortType }
    });
};

/**
 * Delete upload by ID
 * @param {string} uploadId - The upload ID
 * @param {number} userId - The user ID (for permission check)
 * @returns {Promise<Upload>}
 */
const deleteUploadById = async (uploadId: string, userId: number): Promise<Upload> => {
    const upload = await getUploadById(uploadId, userId);

    if (!upload) {
        throw new ApiError(httpStatus.NOT_FOUND, 'Upload not found');
    }

    try {
        const storage = getStorageInstance();
        const destinationKey = `uploads/${upload.userId}/${upload.filename}`;

        // Delete file from storage
        await storage.deleteFile({ key: destinationKey });

        // Delete database record
        await prisma.upload.delete({
            where: { id: uploadId }
        });

        return upload;
    } catch (error) {
        if (error instanceof ApiError) {
            throw error;
        }
        throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, 'Failed to delete upload');
    }
};

/**
 * Generate download URL for upload
 * @param {string} uploadId - The upload ID
 * @param {number} userId - The user ID (for permission check)
 * @returns {Promise<string>}
 */
const generateDownloadUrl = async (uploadId: string, userId?: number): Promise<string> => {
    const upload = await getUploadById(uploadId, userId);

    if (!upload) {
        throw new ApiError(httpStatus.NOT_FOUND, 'Upload not found');
    }

    try {
        const storage = getStorageInstance();
        const destinationKey = `uploads/${upload.userId}/${upload.filename}`;

        return await storage.generateDownloadSignedUrl({
            key: destinationKey,
            fileName: upload.originalName
        });
    } catch (error) {
        throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, 'Failed to generate download URL');
    }
};

export default {
    uploadFile,
    getUploadById,
    getUserUploads,
    deleteUploadById,
    generateDownloadUrl
};
