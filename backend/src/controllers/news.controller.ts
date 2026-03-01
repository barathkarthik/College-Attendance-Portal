import { Response, NextFunction } from 'express';
import type { AuthRequest } from '../types';

// TODO: Implement news controller
// GET /news, GET /news/:newsId, POST /news, PATCH /news/:newsId, DELETE /news/:newsId

export const newsController = {
  async getNews(_req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      // TODO: Implement
      res.status(200).json({ data: [], total: 0 });
    } catch (err) {
      next(err);
    }
  },

  async getNewsById(_req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      // TODO: Implement
      res.status(200).json({ data: null });
    } catch (err) {
      next(err);
    }
  },

  async createNews(_req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      // TODO: Implement
      res.status(201).json({ success: true, data: null });
    } catch (err) {
      next(err);
    }
  },

  async updateNews(_req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      // TODO: Implement
      res.status(200).json({ success: true, data: null });
    } catch (err) {
      next(err);
    }
  },

  async deleteNews(_req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      // TODO: Implement
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },
};
