import { FILE_UPLOAD } from '../constants';
import { AppError } from './errors';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { randomUUID } from 'crypto';

export interface UploadedFile {
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  path: string;
  url: string;
}

export async function validateFile(file: File): Promise<void> {
  if (!file) {
    throw new AppError('الملف مطلوب', 400);
  }

  if (file.size > FILE_UPLOAD.MAX_SIZE) {
    throw new AppError(
      `حجم الملف يتجاوز الحد المسموح به (${FILE_UPLOAD.MAX_SIZE / 1024 / 1024}MB)`,
      400
    );
  }

  const extension = '.' + file.name.split('.').pop()?.toLowerCase();
  if (!FILE_UPLOAD.ALLOWED_EXTENSIONS.includes(extension)) {
    throw new AppError('نوع الملف غير مسموح به', 400);
  }

  if (!FILE_UPLOAD.ALLOWED_TYPES.includes(file.type)) {
    throw new AppError('نوع الملف غير مسموح به', 400);
  }
}

export async function saveFile(file: File): Promise<UploadedFile> {
  await validateFile(file);

  const uploadDir = process.env.FILE_STORAGE_PATH || './public/uploads';
  await mkdir(uploadDir, { recursive: true });

  const extension = '.' + file.name.split('.').pop()?.toLowerCase();
  const filename = `${randomUUID()}${extension}`;
  const path = join(uploadDir, filename);

  const bytes = await file.arrayBuffer();
  await writeFile(path, Buffer.from(bytes));

  return {
    filename,
    originalName: file.name,
    mimeType: file.type,
    size: file.size,
    path,
    url: `/uploads/${filename}`,
  };
}