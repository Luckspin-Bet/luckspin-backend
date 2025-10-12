import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { LoggerUtil } from '@app/utils/logger.util';

@Injectable()
export class TraceMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    // Gera um trace ID para a requisição se não existir
    const traceId =
      (req.headers['x-trace-id'] as string) || LoggerUtil.generateTraceId();

    // Define o trace ID no header da resposta
    res.setHeader('x-trace-id', traceId);

    // Define o trace ID no contexto do logger
    LoggerUtil.setTraceId(traceId);

    // Adiciona o trace ID ao request para uso posterior
    (req as any).traceId = traceId;

    next();
  }
}
