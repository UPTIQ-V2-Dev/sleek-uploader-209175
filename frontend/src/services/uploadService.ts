import { api } from '@/lib/api';
import { mockUploadResponse } from '@/data/mockData';
import type { UploadRequest, UploadResponse } from '@/types/upload';

export const uploadFile = async (request: UploadRequest): Promise<UploadResponse> => {
    if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
        // Simulate upload delay
        await new Promise(resolve => setTimeout(resolve, 1500));

        return {
            ...mockUploadResponse,
            originalName: request.file.name,
            size: request.file.size,
            mimeType: request.file.type,
            filename: request.file.name.replace(/[^a-zA-Z0-9.-]/g, '_')
        };
    }

    const formData = new FormData();
    formData.append('file', request.file);

    const response = await api.post<UploadResponse>('/api/upload', formData, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    });

    return response.data;
};

export const getFile = async (fileId: string): Promise<UploadResponse> => {
    if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
        return {
            ...mockUploadResponse,
            id: fileId
        };
    }

    const response = await api.get<UploadResponse>(`/api/file/${fileId}`);
    return response.data;
};
