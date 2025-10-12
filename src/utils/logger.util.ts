import { Logger } from 'nestjs-pino';
import { v4 as uuidv4 } from 'uuid';

export interface LogContext {
  module?: string;
  method?: string;
  userId?: string;
  tenantId?: string;
  gameId?: string;
  channelId?: string;
  operatorId?: string;
  [key: string]: any;
}

export class LoggerUtil {
  private static traceId: string;
  private static logger: Logger;

  static initialize(logger: Logger) {
    this.logger = logger;
  }

  static generateTraceId(): string {
    this.traceId = uuidv4();
    return this.traceId;
  }

  static getTraceId(): string {
    if (!this.traceId) {
      this.traceId = uuidv4();
    }
    return this.traceId;
  }

  static setTraceId(traceId: string): void {
    this.traceId = traceId;
  }

  private static isPrettyEnabled(): boolean {
    // Força pretty com LOG_PRETTY=true ou quando o processo tem um TTY e não está em produção
    return (
      process.env.LOG_PRETTY === 'true' ||
      (process.stdout &&
        process.stdout.isTTY &&
        process.env.NODE_ENV !== 'production')
    );
  }

  private static color(level: string, text: string): string {
    const RESET = '\u001b[0m';
    const colors: Record<string, string> = {
      error: '\u001b[31m', // red
      warn: '\u001b[33m', // yellow
      info: '\u001b[32m', // green
      debug: '\u001b[34m', // blue
      trace: '\u001b[35m',
    };
    const colorCode = colors[level] || '';
    return colorCode + text + RESET;
  }

  private static prettyFormat(
    level: string,
    message: string,
    context?: LogContext,
    error?: Error,
  ): string {
    const timestamp = new Date().toISOString();
    const lvl = this.color(level, level.toUpperCase());

    let output = `[${timestamp}] ${lvl} ${message}`;

    if (context && Object.keys(context).length > 0) {
      try {
        output += '\n' + JSON.stringify(context, null, 2);
      } catch (e) {
        output += '\n[context-could-not-be-serialized]';
      }
    }

    if (error) {
      output +=
        '\n' + this.color('error', `Error: ${error.name}: ${error.message}`);
      if (error.stack) {
        // stack em nova linha, indentada
        const stack = error.stack
          .split('\n')
          .map((l) => '  ' + l)
          .join('\n');
        output += '\n' + this.color('error', stack);
      }
    }

    return output;
  }

  private static formatLog(
    level: string,
    message: string,
    context?: LogContext,
    error?: Error,
  ) {
    const logData: any = {
      traceId: this.getTraceId(),
      timestamp: new Date().toISOString(),
      level,
      message,
      ...context,
    };

    if (error) {
      logData.error = {
        name: error.name,
        message: error.message,
        stack: error.stack,
      };
    }

    return logData;
  }

  static info(message: string, context?: LogContext): void {
    if (this.logger && !this.isPrettyEnabled()) {
      this.logger.log(this.formatLog('info', message, context));
      return;
    }

    // pretty or no logger: print human-friendly output
    const pretty = this.prettyFormat('info', message, context);
    console.log(pretty);
  }

  static error(message: string, context?: LogContext, error?: Error): void {
    if (this.logger && !this.isPrettyEnabled()) {
      this.logger.error(this.formatLog('error', message, context, error));
      return;
    }

    const pretty = this.prettyFormat('error', message, context, error);
    console.error(pretty);
  }

  static warn(message: string, context?: LogContext): void {
    if (this.logger && !this.isPrettyEnabled()) {
      this.logger.warn(this.formatLog('warn', message, context));
      return;
    }

    const pretty = this.prettyFormat('warn', message, context);
    console.warn(pretty);
  }

  static debug(message: string, context?: LogContext): void {
    if (this.logger && !this.isPrettyEnabled()) {
      this.logger.debug(this.formatLog('debug', message, context));
      return;
    }

    const pretty = this.prettyFormat('debug', message, context);
    console.debug(pretty);
  }
}
