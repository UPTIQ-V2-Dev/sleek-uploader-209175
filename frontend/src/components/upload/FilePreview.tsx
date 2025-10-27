import { X, CheckCircle, AlertCircle } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { FileTypeIcon } from './FileTypeIcon';
import { formatFileSize, getFileTypeCategory } from '@/utils/fileValidation';
import type { UploadFile } from '@/types/upload';

interface FilePreviewProps {
    file: UploadFile;
    onRemove: () => void;
}

export const FilePreview = ({ file, onRemove }: FilePreviewProps) => {
    const isImage = getFileTypeCategory(file.type) === 'image';

    return (
        <Card className='p-4'>
            <div className='flex items-start gap-3'>
                <div className='relative flex-shrink-0'>
                    {isImage && file.preview ? (
                        <img
                            src={file.preview}
                            alt={file.name}
                            className='h-16 w-16 rounded object-cover'
                        />
                    ) : (
                        <div className='flex h-16 w-16 items-center justify-center rounded bg-muted'>
                            <FileTypeIcon
                                mimeType={file.type}
                                className='h-8 w-8'
                            />
                        </div>
                    )}

                    {file.status === 'success' && (
                        <CheckCircle className='absolute -right-1 -top-1 h-5 w-5 rounded-full bg-background text-green-500' />
                    )}

                    {file.status === 'error' && (
                        <AlertCircle className='absolute -right-1 -top-1 h-5 w-5 rounded-full bg-background text-red-500' />
                    )}
                </div>

                <div className='min-w-0 flex-1'>
                    <div className='flex items-start justify-between'>
                        <div className='min-w-0 flex-1'>
                            <p className='truncate text-sm font-medium text-foreground'>{file.name}</p>
                            <p className='text-xs text-muted-foreground'>{formatFileSize(file.size)}</p>
                        </div>

                        <Button
                            variant='ghost'
                            size='sm'
                            onClick={onRemove}
                            className='h-6 w-6 p-0'
                        >
                            <X className='h-4 w-4' />
                        </Button>
                    </div>

                    {file.status === 'uploading' && typeof file.uploadProgress === 'number' && (
                        <div className='mt-2'>
                            <Progress
                                value={file.uploadProgress}
                                className='h-1'
                            />
                            <p className='mt-1 text-xs text-muted-foreground'>Uploading... {file.uploadProgress}%</p>
                        </div>
                    )}

                    {file.status === 'success' && <p className='mt-1 text-xs text-green-600'>Upload complete</p>}

                    {file.status === 'error' && file.error && <p className='mt-1 text-xs text-red-600'>{file.error}</p>}
                </div>
            </div>
        </Card>
    );
};
