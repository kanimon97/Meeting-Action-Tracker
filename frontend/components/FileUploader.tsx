import React, { useState, useCallback, useRef } from 'react';
import { UploadCloudIcon } from './Icons';

interface FileUploaderProps {
  onFileSelect: (file: File) => void;
  isLoading: boolean;
  acceptedFileTypes: string[];
}

const FileUploader: React.FC<FileUploaderProps> = ({ onFileSelect, isLoading, acceptedFileTypes }) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const acceptedMimeTypes = {
    '.txt': 'text/plain',
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelect(e.target.files[0]);
    }
  };
  
  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const isValidFileType = (file: File) => {
    return file.type === 'text/plain';
  }

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (isValidFileType(file)) {
        onFileSelect(file);
      } else {
        alert(`Invalid file type. Please upload a ${acceptedFileTypes.join(', ')} file.`);
      }
      e.dataTransfer.clearData();
    }
  }, [onFileSelect, acceptedFileTypes]);

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };
  
  const borderStyle = isDragging ? 'border-primary bg-blue-100' : 'border-border bg-background';

  return (
    <div
      className={`relative flex flex-col items-center justify-center w-full p-8 border-2 border-dashed rounded-none transition-all duration-300 ${borderStyle} hover:border-primary cursor-pointer`}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onClick={openFileDialog}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept={acceptedFileTypes.join(',')}
        onChange={handleFileChange}
        disabled={isLoading}
        className="hidden"
      />
      <div className="text-center">
        <UploadCloudIcon />
        <p className="mt-4 text-lg font-semibold text-foreground">
          Drag & drop your file here
        </p>
        <p className="mt-1 text-sm text-foreground/80">
          or <span className="font-bold text-primary">click to browse</span>
        </p>
        <p className="mt-2 text-xs text-foreground/60 font-mono">
          SUPPORTS: {acceptedFileTypes.map(t => t.toUpperCase()).join(', ')}
        </p>
      </div>
    </div>
  );
};

export default FileUploader;