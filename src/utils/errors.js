export class DriftAppError extends Error {
  constructor(message, code = 'DRIFT_ERROR', statusCode = 400) {
    super(message);
    this.name = 'DriftAppError';
    this.code = code;
    this.statusCode = statusCode;
  }
}
