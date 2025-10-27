import { uploadService } from '../services/index.ts';
import ApiError from '../utils/ApiError.ts';
import catchAsyncWithAuth from '../utils/catchAsyncWithAuth.ts';
import pick from '../utils/pick.ts';
import httpStatus from 'http-status';

const uploadFile = catchAsyncWithAuth(async (req, res) => {
    if (!req.file) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'No file uploaded');
    }

    const userId = req.user.id;
    const upload = await uploadService.uploadFile(req.file, userId);

    res.status(httpStatus.CREATED).send(upload);
});

const getFile = catchAsyncWithAuth(async (req, res) => {
    const { fileId } = req.params;
    const userId = req.user.id;

    const upload = await uploadService.getUploadById(fileId, userId);
    if (!upload) {
        throw new ApiError(httpStatus.NOT_FOUND, 'File not found');
    }

    res.send(upload);
});

const getUserUploads = catchAsyncWithAuth(async (req, res) => {
    const userId = req.user.id;
    const options = pick(req.validatedQuery, ['limit', 'page', 'sortBy', 'sortType']);

    const uploads = await uploadService.getUserUploads(userId, options);
    res.send(uploads);
});

const deleteFile = catchAsyncWithAuth(async (req, res) => {
    const { fileId } = req.params;
    const userId = req.user.id;

    await uploadService.deleteUploadById(fileId, userId);
    res.status(httpStatus.NO_CONTENT).send();
});

const downloadFile = catchAsyncWithAuth(async (req, res) => {
    const { fileId } = req.params;
    const userId = req.user.id;

    const downloadUrl = await uploadService.generateDownloadUrl(fileId, userId);

    // Redirect to the signed URL
    res.redirect(downloadUrl);
});

export default {
    uploadFile,
    getFile,
    getUserUploads,
    deleteFile,
    downloadFile
};
