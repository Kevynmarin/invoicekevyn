import { Request, Response, NextFunction } from 'express';
import { JwtService } from '../../../application/shared/JwtService';
import { UnauthorizedError, ForbiddenError } from '../../../domain/errors/DomainError';

export interface AuthRequest extends Request {
  user?: { id: string; role: string };
}

export function createAuthMiddleware(jwtService: JwtService) {
  return (req: AuthRequest, _res: Response, next: NextFunction): void => {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      return next(new UnauthorizedError('Missing or invalid token'));
    }
    try {
      const token = header.split(' ')[1];
      req.user = jwtService.verify(token);
      next();
    } catch {
      next(new UnauthorizedError('Invalid or expired token'));
    }
  };
}

export function requireRole(...roles: string[]) {
  return (req: AuthRequest, _res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new ForbiddenError('Insufficient permissions'));
    }
    next();
  };
}
