export function success(res, data, status = 200, extra = {}) {
  return res.status(status).json({ success: true, data, ...extra });
}
export class AppError extends Error {
  constructor(status, message) { super(message); this.status = status; this.expose = status < 500; }
}
