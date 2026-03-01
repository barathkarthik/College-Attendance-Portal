declare namespace Express {
  namespace Multer {
    interface File {
      fieldname: string;
      originalname: string;
      encoding: string;
      mimetype: string;
      size: number;
      destination: string;
      filename: string;
      path: string;
      buffer?: Buffer;
    }
  }
}

declare module 'multer' {
  import { Request } from 'express';

  interface StorageEngine {
    _handleFile(req: Request, file: Express.Multer.File, cb: (err?: Error, info?: Partial<Express.Multer.File>) => void): void;
    _removeFile(req: Request, file: Express.Multer.File, cb: (err: Error | null) => void): void;
  }

  interface Options {
    storage?: StorageEngine;
    fileFilter?: (req: Request, file: Express.Multer.File, cb: (error: Error | null, accept?: boolean) => void) => void;
    limits?: { fileSize?: number };
  }

  interface MulterInstance {
    (options?: Options): Multer;
    diskStorage(options: {
      destination?: (req: Request, file: Express.Multer.File, cb: (err: Error | null, dest: string) => void) => void;
      filename?: (req: Request, file: Express.Multer.File, cb: (err: Error | null, name: string) => void) => void;
    }): StorageEngine;
  }

  interface Multer {
    single(name: string): (req: Request, res: unknown, next: (err?: unknown) => void) => void;
  }

  const multer: MulterInstance;
  export default multer;
}
