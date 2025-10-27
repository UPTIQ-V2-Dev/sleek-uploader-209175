import Joi from 'joi';

const uploadFile = {
    body: Joi.object().keys({
        // File will be handled by multer middleware, no body validation needed for file
    })
};

const getFile = {
    params: Joi.object().keys({
        fileId: Joi.string().required()
    })
};

const getUserUploads = {
    query: Joi.object().keys({
        limit: Joi.number().integer().min(1).max(100).default(10),
        page: Joi.number().integer().min(1).default(1),
        sortBy: Joi.string().valid('uploadedAt', 'filename', 'size').default('uploadedAt'),
        sortType: Joi.string().valid('asc', 'desc').default('desc')
    })
};

const deleteFile = {
    params: Joi.object().keys({
        fileId: Joi.string().required()
    })
};

export default {
    uploadFile,
    getFile,
    getUserUploads,
    deleteFile
};
