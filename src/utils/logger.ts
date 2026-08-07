type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface LogContext {
  command?: string;
  event?: string;
  interaction?: string;
  guildId?: string;
  userId?: string;
  [key: string]: string | number | boolean | undefined;
}

const LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

class Logger {
  private level: LogLevel = 'info';

  setLevel(level: LogLevel): void {
    this.level = level;
  }

  private shouldLog(level: LogLevel): boolean {
    return LEVELS[level] >= LEVELS[this.level];
  }

  private write(level: LogLevel, message: string, context?: LogContext, ...args: unknown[]): void {
    if (!this.shouldLog(level)) return;

    const timestamp = new Date().toISOString();
    const prefix = `[${timestamp}] [${level.toUpperCase()}]`;
    const contextSuffix = context && Object.keys(context).length > 0 ? ` ${JSON.stringify(context)}` : '';

    const line = `${prefix} ${message}${contextSuffix}`;

    switch (level) {
      case 'debug':
        console.debug(line, ...args);
        break;
      case 'info':
        console.info(line, ...args);
        break;
      case 'warn':
        console.warn(line, ...args);
        break;
      case 'error':
        console.error(line, ...args);
        break;
    }
  }

  debug(message: string, context?: LogContext, ...args: unknown[]): void {
    this.write('debug', message, context, ...args);
  }

  info(message: string, context?: LogContext, ...args: unknown[]): void {
    this.write('info', message, context, ...args);
  }

  warn(message: string, context?: LogContext, ...args: unknown[]): void {
    this.write('warn', message, context, ...args);
  }

  error(message: string, context?: LogContext, ...args: unknown[]): void {
    this.write('error', message, context, ...args);
  }
}

export const logger = new Logger();
