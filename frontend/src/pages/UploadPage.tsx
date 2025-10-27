import { useState } from 'react';
import { toast } from 'sonner';
import { FileDropzone } from '@/components/upload/FileDropzone';
import { FilePreview } from '@/components/upload/FilePreview';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { uploadFile } from '@/services/uploadService';
import type { UploadFile } from '@/types/upload';

export const UploadPage = () => {
    const [files, setFiles] = useState<UploadFile[]>([]);
    const [uploadedFiles, setUploadedFiles] = useState<UploadFile[]>([]);
    const [isUploading, setIsUploading] = useState(false);

    const handleFilesAdded = (newFiles: UploadFile[]) => {
        setFiles(prev => [...prev, ...newFiles]);
    };

    const handleRemoveFile = (index: number) => {
        setFiles(prev => prev.filter((_, i) => i !== index));
    };

    const handleRemoveUploadedFile = (index: number) => {
        setUploadedFiles(prev => prev.filter((_, i) => i !== index));
    };

    const handleUploadFile = async (fileIndex: number) => {
        const file = files[fileIndex];
        if (!file || file.status !== 'pending') return;

        // Update status to uploading
        setFiles(prev => {
            const updated = [...prev];
            updated[fileIndex] = { ...updated[fileIndex], status: 'uploading', uploadProgress: 0 };
            return updated;
        });

        // Simulate progress
        const progressInterval = setInterval(() => {
            setFiles(prev => {
                const updated = [...prev];
                if (updated[fileIndex] && updated[fileIndex].status === 'uploading') {
                    const currentProgress = updated[fileIndex].uploadProgress || 0;
                    if (currentProgress < 90) {
                        updated[fileIndex] = {
                            ...updated[fileIndex],
                            uploadProgress: Math.min(90, currentProgress + Math.random() * 30)
                        };
                    }
                }
                return updated;
            });
        }, 200);

        try {
            await uploadFile({ file: file.file });

            // Update to success
            setFiles(prev => {
                const updated = [...prev];
                updated[fileIndex] = {
                    ...updated[fileIndex],
                    status: 'success',
                    uploadProgress: 100
                };
                return updated;
            });

            // Move to uploaded files after a short delay
            setTimeout(() => {
                setFiles(prev => prev.filter((_, index) => index !== fileIndex));
                setUploadedFiles(prev => [
                    ...prev,
                    {
                        ...file,
                        status: 'success'
                    }
                ]);
            }, 1000);

            toast.success('File uploaded successfully!');
        } catch (error) {
            setFiles(prev => {
                const updated = [...prev];
                updated[fileIndex] = {
                    ...updated[fileIndex],
                    status: 'error',
                    error: error instanceof Error ? error.message : 'Upload failed'
                };
                return updated;
            });

            toast.error('Upload failed. Please try again.');
        } finally {
            clearInterval(progressInterval);
        }
    };

    const handleUploadAll = async () => {
        setIsUploading(true);

        const pendingFiles = files
            .map((file, index) => ({ file, index }))
            .filter(({ file }) => file.status === 'pending');

        try {
            for (const { index } of pendingFiles) {
                await handleUploadFile(index);
            }
        } finally {
            setIsUploading(false);
        }
    };

    const handleClearAll = () => {
        setFiles([]);
        setUploadedFiles([]);
    };

    const pendingFiles = files.filter(file => file.status === 'pending');
    const hasUploadingFiles = files.some(file => file.status === 'uploading');

    return (
        <div className='min-h-screen bg-background'>
            <div className='container mx-auto max-w-4xl px-4 py-8'>
                <div className='mb-8 text-center'>
                    <h1 className='mb-2 text-3xl font-bold text-foreground'>File Upload</h1>
                    <p className='text-muted-foreground'>Upload images and PDF files up to 5MB each</p>
                </div>

                <div className='space-y-6'>
                    {/* Dropzone */}
                    <FileDropzone
                        onFilesAdded={handleFilesAdded}
                        disabled={isUploading || hasUploadingFiles}
                    />

                    {/* Pending Files */}
                    {files.length > 0 && (
                        <Card className='p-6'>
                            <div className='mb-4 flex items-center justify-between'>
                                <h2 className='text-lg font-semibold'>Files to Upload ({files.length})</h2>
                                <div className='flex gap-2'>
                                    {pendingFiles.length > 0 && (
                                        <Button
                                            onClick={handleUploadAll}
                                            disabled={isUploading || hasUploadingFiles}
                                            className='min-w-[100px]'
                                        >
                                            {isUploading || hasUploadingFiles
                                                ? 'Uploading...'
                                                : `Upload All (${pendingFiles.length})`}
                                        </Button>
                                    )}
                                    <Button
                                        variant='outline'
                                        onClick={handleClearAll}
                                        disabled={isUploading || hasUploadingFiles}
                                    >
                                        Clear All
                                    </Button>
                                </div>
                            </div>

                            <div className='space-y-3'>
                                {files.map((file, index) => (
                                    <FilePreview
                                        key={file.id}
                                        file={file}
                                        onRemove={() => handleRemoveFile(index)}
                                    />
                                ))}
                            </div>
                        </Card>
                    )}

                    {/* Uploaded Files */}
                    {uploadedFiles.length > 0 && (
                        <Card className='p-6'>
                            <div className='mb-4 flex items-center justify-between'>
                                <h2 className='text-lg font-semibold text-green-600'>
                                    Successfully Uploaded ({uploadedFiles.length})
                                </h2>
                                <Button
                                    variant='outline'
                                    onClick={() => setUploadedFiles([])}
                                    size='sm'
                                >
                                    Clear History
                                </Button>
                            </div>

                            <div className='space-y-3'>
                                {uploadedFiles.map((file, index) => (
                                    <FilePreview
                                        key={file.id}
                                        file={file}
                                        onRemove={() => handleRemoveUploadedFile(index)}
                                    />
                                ))}
                            </div>
                        </Card>
                    )}

                    {/* Empty State */}
                    {files.length === 0 && uploadedFiles.length === 0 && (
                        <Card className='p-8'>
                            <div className='text-center text-muted-foreground'>
                                <p className='text-lg'>No files selected</p>
                                <p className='text-sm'>Drag and drop files above or click to browse</p>
                            </div>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    );
};
