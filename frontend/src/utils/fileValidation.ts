import { ALLOWED_FILE_TYPES, MAX_FILE_SIZE, type FileValidationResult } from '../types/upload';

export const validateFile = (file: File): FileValidationResult => {
    // Check file size
    if (file.size > MAX_FILE_SIZE) {
        return {
            isValid: false,
            error: `File size must be less than ${Math.round(MAX_FILE_SIZE / (1024 * 1024))}MB`
        };
    }

    // Check file type
    if (!ALLOWED_FILE_TYPES.includes(file.type as any)) {
        return {
            isValid: false,
            error: 'Only images (JPEG, PNG, GIF, WebP) and PDF files are allowed'
        };
    }

    return { isValid: true };
};

export const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';

    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
};

export const getFileTypeCategory = (mimeType: string): 'image' | 'pdf' => {
    if (mimeType === 'application/pdf') return 'pdf';
    return 'image';
};

export const generatePreviewUrl = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => {
            if (typeof reader.result === 'string') {
                resolve(reader.result);
            } else {
                reject(new Error('Failed to generate preview'));
            }
        };

        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsDataURL(file);
    });
};
