import { useCallback, useState } from 'react';
import { Upload, FileImage, FileText } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { validateFile, generatePreviewUrl } from '@/utils/fileValidation';
import { ALLOWED_FILE_TYPES, MAX_FILE_SIZE } from '@/types/upload';
import type { UploadFile } from '@/types/upload';

interface FileDropzoneProps {
    onFilesAdded: (files: UploadFile[]) => void;
    disabled?: boolean;
}

export const FileDropzone = ({ onFilesAdded, disabled = false }: FileDropzoneProps) => {
    const [isDragOver, setIsDragOver] = useState(false);

    const processFiles = useCallback(
        async (files: FileList) => {
            const validFiles: UploadFile[] = [];

            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                const validation = validateFile(file);

                if (validation.isValid) {
                    let preview: string | undefined;

                    // Generate preview for images
                    if (file.type.startsWith('image/')) {
                        try {
                            preview = await generatePreviewUrl(file);
                        } catch {
                            console.warn('Failed to generate preview for', file.name);
                        }
                    }

                    validFiles.push({
                        id: `${Date.now()}-${i}`,
                        name: file.name,
                        size: file.size,
                        type: file.type,
                        file,
                        preview,
                        status: 'pending'
                    });
                }
            }

            if (validFiles.length > 0) {
                onFilesAdded(validFiles);
            }
        },
        [onFilesAdded]
    );

    const handleDrop = useCallback(
        (e: React.DragEvent<HTMLDivElement>) => {
            e.preventDefault();
            setIsDragOver(false);

            if (disabled) return;

            const files = e.dataTransfer.files;
            if (files.length > 0) {
                processFiles(files);
            }
        },
        [processFiles, disabled]
    );

    const handleDragOver = useCallback(
        (e: React.DragEvent<HTMLDivElement>) => {
            e.preventDefault();
            if (!disabled) {
                setIsDragOver(true);
            }
        },
        [disabled]
    );

    const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragOver(false);
    }, []);

    const handleFileSelect = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const files = e.target.files;
            if (files && files.length > 0) {
                processFiles(files);
            }
            // Reset input value to allow selecting the same file again
            e.target.value = '';
        },
        [processFiles]
    );

    const acceptedTypes = ALLOWED_FILE_TYPES.join(',');
    const maxSizeMB = Math.round(MAX_FILE_SIZE / (1024 * 1024));

    return (
        <Card
            className={`
        relative border-2 border-dashed transition-colors duration-200
        ${
            isDragOver && !disabled
                ? 'border-primary bg-primary/5'
                : 'border-muted-foreground/25 hover:border-muted-foreground/50'
        }
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
      `}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
        >
            <input
                type='file'
                accept={acceptedTypes}
                onChange={handleFileSelect}
                disabled={disabled}
                className='absolute inset-0 h-full w-full cursor-pointer opacity-0'
                multiple
            />

            <div className='flex flex-col items-center justify-center px-6 py-12 text-center'>
                <div className='mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10'>
                    <Upload className='h-6 w-6 text-primary' />
                </div>

                <div className='mb-2'>
                    <p className='text-lg font-semibold text-foreground'>
                        {isDragOver ? 'Drop files here' : 'Upload your files'}
                    </p>
                    <p className='text-sm text-muted-foreground'>Drag and drop files or click to browse</p>
                </div>

                <div className='mb-4'>
                    <Button
                        variant='outline'
                        size='sm'
                        disabled={disabled}
                        className='pointer-events-none'
                    >
                        Choose Files
                    </Button>
                </div>

                <div className='flex items-center gap-4 text-xs text-muted-foreground'>
                    <div className='flex items-center gap-1'>
                        <FileImage className='h-4 w-4' />
                        <span>Images</span>
                    </div>
                    <div className='flex items-center gap-1'>
                        <FileText className='h-4 w-4' />
                        <span>PDF</span>
                    </div>
                </div>

                <p className='mt-2 text-xs text-muted-foreground'>Maximum file size: {maxSizeMB}MB</p>
            </div>
        </Card>
    );
};
