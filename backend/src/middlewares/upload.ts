import { ALLOWED_MIME_TYPES, MAX_FILE_SIZE } from '../services/upload.service.ts';
import ApiError from '../utils/ApiError.ts';
import httpStatus from 'http-status';
import multer from 'multer';

// Configure multer for memory storage (we'll upload directly to cloud storage)
const storage = multer.memoryStorage();

const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    // Check if mime type is allowed
    if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new ApiError(httpStatus.UNSUPPORTED_MEDIA_TYPE, 'Unsupported file type'));
    }
};

// Create multer upload instance
const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: MAX_FILE_SIZE, // 5MB limit
        files: 1 // Only allow single file upload
    }
});

// Middleware for single file upload
export const uploadSingle = upload.single('file');

// Error handler for multer errors
export const handleUploadError = (err: any, req: any, res: any, next: any) => {
    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return next(new ApiError(httpStatus.REQUEST_ENTITY_TOO_LARGE, 'File size exceeds 5MB limit'));
        }
        if (err.code === 'LIMIT_FILE_COUNT') {
            return next(new ApiError(httpStatus.BAD_REQUEST, 'Only one file allowed'));
        }
        if (err.code === 'LIMIT_UNEXPECTED_FILE') {
            return next(new ApiError(httpStatus.BAD_REQUEST, 'Unexpected file field'));
        }
        return next(new ApiError(httpStatus.BAD_REQUEST, 'File upload error'));
    }
    next(err);
};
