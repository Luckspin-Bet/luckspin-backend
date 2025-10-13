import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { LoggerUtil } from '@app/utils/logger.util';

@Injectable()
export class TraceMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const traceId =
      (req.headers['x-trace-id'] as string) || LoggerUtil.generateTraceId();

    res.setHeader('x-trace-id', traceId);

    LoggerUtil.setTraceId(traceId);

    (req as any).traceId = traceId;

    next();
  }
}
