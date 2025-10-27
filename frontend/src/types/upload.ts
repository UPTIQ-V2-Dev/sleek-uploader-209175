export interface UploadFile {
    id: string;
    name: string;
    size: number;
    type: string;
    file: File;
    preview?: string;
    uploadProgress?: number;
    status: 'pending' | 'uploading' | 'success' | 'error';
    error?: string;
}

export interface UploadResponse {
    id: string;
    filename: string;
    originalName: string;
    size: number;
    mimeType: string;
    url: string;
    uploadedAt: string;
}

export interface UploadRequest {
    file: File;
}

export interface FileValidationResult {
    isValid: boolean;
    error?: string;
}

export const ALLOWED_FILE_TYPES = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/webp',
    'application/pdf'
] as const;

export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB in bytes

export type AllowedFileType = (typeof ALLOWED_FILE_TYPES)[number];
