class Logger {
  constructor() {
    this.logs = [];
  }

  log(level, message, meta) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      meta,
    };
    this.logs.push(logEntry);
    try {
      const storedLogs = JSON.parse(localStorage.getItem('appLogs') || '[]');
      storedLogs.push(logEntry);
      localStorage.setItem('appLogs', JSON.stringify(storedLogs));
    } catch {
      // Fail silently if localStorage not available
    }
  }

  info(message, meta) {
    this.log('INFO', message, meta);
  }

  warn(message, meta) {
    this.log('WARN', message, meta);
  }

  error(message, meta) {
    this.log('ERROR', message, meta);
  }

  getLogs() {
    return this.logs;
  }
}

export default new Logger();
