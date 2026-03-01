import path from 'path';
import fs from 'fs';
import { profileRepository } from '../repositories/profile.repository';
import { feesRepository } from '../repositories/fees.repository';
import { fileRepository } from '../repositories/file.repository';
import { reexamRepository } from '../repositories/reexam.repository';
import {
  BadRequestError,
  ForbiddenError,
  NotFoundError,
} from '../utils/errors';
import { uploadPaths } from '../middleware/upload.middleware';
import type { UserRole } from '../types';

export const fileService = {
  async saveProfilePhoto(studentId: string, filename: string): Promise<{ url: string }> {
    await profileRepository.updateProfile(studentId, {
      profilePhotoUrl: `/api/v1/files/${filename}`,
    });
    return { url: `/api/v1/files/${filename}` };
  },

  async saveReceipt(
    studentId: string,
    paymentId: number,
    filename: string
  ): Promise<{ url: string }> {
    const payment = await feesRepository.getPaymentById(paymentId);
    if (!payment) throw new NotFoundError('Payment not found');
    if (payment.student_id !== studentId) {
      throw new ForbiddenError('Not authorized to upload receipt for this payment');
    }
    await feesRepository.updateReceiptFilePath(paymentId, filename);
    return { url: `/api/v1/files/${filename}` };
  },

  async saveMarksheet(
    studentId: string,
    semesterId: number,
    filename: string
  ): Promise<{ url: string }> {
    await fileRepository.upsertMarksheet(studentId, semesterId, filename);
    return { url: `/api/v1/files/${filename}` };
  },

  async saveHallTicket(registrationId: number, studentId: string, filename: string): Promise<{ url: string }> {
    const reg = await reexamRepository.getRegistrationById(registrationId);
    if (!reg) throw new NotFoundError('Registration not found');
    if (reg.student_id !== studentId) {
      throw new ForbiddenError('Not authorized');
    }
    await reexamRepository.updateHallTicketUrl(registrationId, `/api/v1/files/${filename}`);
    return { url: `/api/v1/files/${filename}` };
  },

  async getFilePath(
    filename: string,
    userId: string | undefined,
    role: UserRole
  ): Promise<string> {
    if (!filename || filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
      throw new BadRequestError('Invalid filename');
    }

    const base = filename.replace(/\.[^.]+$/, '');
    const lastUnderscore = base.lastIndexOf('_');
    const idPart = lastUnderscore >= 0 ? base.slice(0, lastUnderscore) : base;

    let fullPath: string;

    if (idPart.startsWith('profile')) {
      const studentId = idPart.slice(7);
      if (role !== 'student' || userId !== studentId) {
        throw new ForbiddenError('Access denied');
      }
      fullPath = path.join(uploadPaths.profile, filename);
    } else if (idPart.startsWith('receipt')) {
      const paymentId = parseInt(idPart.slice(7), 10);
      if (isNaN(paymentId)) throw new NotFoundError('File not found');
      const payment = await feesRepository.getPaymentById(paymentId);
      if (!payment) throw new NotFoundError('File not found');
      if (role === 'student' && payment.student_id !== userId) {
        throw new ForbiddenError('Access denied');
      }
      if (role === 'teacher' || role === 'faculty') {
        throw new ForbiddenError('Access denied');
      }
      fullPath = path.join(uploadPaths.receipts, filename);
    } else if (idPart.startsWith('marksheet')) {
      const rest = idPart.slice(9);
      if (role !== 'admin' && role !== 'accounts') {
        const sid = rest.split('-')[0];
        if (userId !== sid) throw new ForbiddenError('Access denied');
      }
      fullPath = path.join(uploadPaths.marksheets, filename);
    } else if (idPart.startsWith('reexam')) {
      const regId = parseInt(idPart.slice(6), 10);
      if (isNaN(regId)) throw new NotFoundError('File not found');
      const reg = await reexamRepository.getRegistrationById(regId);
      if (!reg) throw new NotFoundError('File not found');
      if (role === 'student' && reg.student_id !== userId) {
        throw new ForbiddenError('Access denied');
      }
      if (role === 'teacher' || role === 'faculty') {
        throw new ForbiddenError('Access denied');
      }
      fullPath = path.join(uploadPaths.reexam, filename);
    } else {
      throw new NotFoundError('File not found');
    }

    if (!fs.existsSync(fullPath)) {
      throw new NotFoundError('File not found');
    }
    return fullPath;
  },
};
