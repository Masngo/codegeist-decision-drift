export function logInfo(scope, message, meta = {}) {
  console.log(JSON.stringify({ level: 'INFO', scope, message, ...meta, ts: new Date().toISOString() }));
}

export function logWarn(scope, message, meta = {}) {
  console.warn(JSON.stringify({ level: 'WARN', scope, message, ...meta, ts: new Date().toISOString() }));
}

export function logError(scope, message, meta = {}) {
  console.error(JSON.stringify({ level: 'ERROR', scope, message, ...meta, ts: new Date().toISOString() }));
}
