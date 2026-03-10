import { Request, Response, NextFunction } from 'express';

/**
 * Middleware that logs method, URL, status, and response time for every request.
 */
export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const start = Date.now();
  const { method, originalUrl, ip } = req;

  res.on('finish', () => {
    const elapsed = Date.now() - start;
    const { statusCode } = res;
    console.log(
      `[${new Date().toISOString()}] ${method} ${originalUrl} ${statusCode} ${elapsed}ms - ${ip}`
    );
  });

  next();
}
