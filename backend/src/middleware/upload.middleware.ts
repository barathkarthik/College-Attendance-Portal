import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { BadRequestError } from '../utils/errors';
import type { AuthRequest } from '../types';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_MIMES = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'] as const;

const uploadsDir = path.join(process.cwd(), 'uploads');

function ensureDir(dir: string): void {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function getExt(mimetype: string): string {
  if (mimetype === 'image/jpeg' || mimetype === 'image/jpg') return 'jpg';
  if (mimetype === 'image/png') return 'png';
  if (mimetype === 'application/pdf') return 'pdf';
  return 'bin';
}

function fileFilter(
  _req: Express.Request,
  file: Express.Multer.File,
  cb: (error: Error | null, accept?: boolean) => void
): void {
  if (!ALLOWED_MIMES.includes(file.mimetype as (typeof ALLOWED_MIMES)[number])) {
    cb(new BadRequestError('Invalid file type. Allowed: JPEG, PNG, PDF'));
    return;
  }
  cb(null, true);
}

export type IdExtractor = (req: AuthRequest) => string;

export function createUploadMiddleware(
  subdir: 'profile' | 'receipts' | 'marksheets' | 'reexam',
  entityPrefix: string,
  idExtractor: IdExtractor
): ReturnType<typeof multer> {
  const dir = path.join(uploadsDir, subdir);
  ensureDir(dir);

  const storage = multer.diskStorage({
    destination: (_req: Express.Request, _file: Express.Multer.File, cb: (err: Error | null, dest: string) => void) => {
      ensureDir(dir);
      cb(null, dir);
    },
    filename: (req: Express.Request, file: Express.Multer.File, cb: (err: Error | null, name: string) => void) => {
      const id = idExtractor(req as unknown as AuthRequest);
      const ext = getExt(file.mimetype);
      const filename = `${entityPrefix}${id}_${Date.now()}.${ext}`;
      cb(null, filename);
    },
  });

  return multer({
    storage,
    fileFilter,
    limits: { fileSize: MAX_FILE_SIZE },
  });
}

export const uploadPaths = {
  root: uploadsDir,
  profile: path.join(uploadsDir, 'profile'),
  receipts: path.join(uploadsDir, 'receipts'),
  marksheets: path.join(uploadsDir, 'marksheets'),
  reexam: path.join(uploadsDir, 'reexam'),
} as const;
