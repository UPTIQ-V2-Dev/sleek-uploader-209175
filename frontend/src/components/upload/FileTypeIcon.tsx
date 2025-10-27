import { FileImage, FileText } from 'lucide-react';
import { getFileTypeCategory } from '@/utils/fileValidation';

interface FileTypeIconProps {
    mimeType: string;
    className?: string;
}

export const FileTypeIcon = ({ mimeType, className = 'h-8 w-8' }: FileTypeIconProps) => {
    const category = getFileTypeCategory(mimeType);

    if (category === 'pdf') {
        return <FileText className={`${className} text-red-500`} />;
    }

    return <FileImage className={`${className} text-blue-500`} />;
};
