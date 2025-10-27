import { uploadService } from "../services/index.js";
import pick from "../utils/pick.js";
import { z } from 'zod';
const uploadSchema = z.object({
    id: z.string(),
    filename: z.string(),
    originalName: z.string(),
    size: z.number(),
    mimeType: z.string(),
    url: z.string(),
    uploadedAt: z.string(),
    userId: z.number()
});
const getUserUploadsTool = {
    id: 'upload_get_user_files',
    name: 'Get User Upload Files',
    description: 'Get paginated list of files uploaded by a user',
    inputSchema: z.object({
        userId: z.number().int(),
        limit: z.number().int().min(1).max(100).optional(),
        page: z.number().int().min(1).optional(),
        sortBy: z.enum(['uploadedAt', 'filename', 'size']).optional(),
        sortType: z.enum(['asc', 'desc']).optional()
    }),
    outputSchema: z.object({
        uploads: z.array(uploadSchema)
    }),
    fn: async (inputs) => {
        const options = pick(inputs, ['limit', 'page', 'sortBy', 'sortType']);
        const result = await uploadService.getUserUploads(inputs.userId, options);
        return { uploads: result };
    }
};
const getUploadByIdTool = {
    id: 'upload_get_by_id',
    name: 'Get Upload By ID',
    description: 'Get upload metadata by ID',
    inputSchema: z.object({
        uploadId: z.string(),
        userId: z.number().int().optional()
    }),
    outputSchema: uploadSchema,
    fn: async (inputs) => {
        const upload = await uploadService.getUploadById(inputs.uploadId, inputs.userId);
        if (!upload) {
            throw new Error('Upload not found');
        }
        return upload;
    }
};
const generateDownloadUrlTool = {
    id: 'upload_generate_download_url',
    name: 'Generate Download URL',
    description: 'Generate a signed download URL for an uploaded file',
    inputSchema: z.object({
        uploadId: z.string(),
        userId: z.number().int().optional()
    }),
    outputSchema: z.object({
        downloadUrl: z.string()
    }),
    fn: async (inputs) => {
        const downloadUrl = await uploadService.generateDownloadUrl(inputs.uploadId, inputs.userId);
        return { downloadUrl };
    }
};
const deleteUploadTool = {
    id: 'upload_delete',
    name: 'Delete Upload',
    description: 'Delete an uploaded file from storage and database',
    inputSchema: z.object({
        uploadId: z.string(),
        userId: z.number().int()
    }),
    outputSchema: z.object({
        success: z.boolean(),
        deletedUpload: uploadSchema
    }),
    fn: async (inputs) => {
        const deletedUpload = await uploadService.deleteUploadById(inputs.uploadId, inputs.userId);
        return { success: true, deletedUpload };
    }
};
export const uploadTools = [
    getUserUploadsTool,
    getUploadByIdTool,
    generateDownloadUrlTool,
    deleteUploadTool
];
