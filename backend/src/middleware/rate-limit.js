import rateLimit from "express-rate-limit";

function minutes(value) { return Number(value) * 60 * 1000; }

export function createApiRateLimiter(config) {
  return rateLimit({
    windowMs: minutes(config.rateLimitWindowMinutes),
    limit: config.rateLimitMaxRequests,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
      error: "RATE_LIMIT_EXCEEDED",
      message: "มีคำขอใช้งานมากเกินไป กรุณาลองใหม่อีกครั้งในภายหลัง"
    }
  });
}

export function createSensitiveRateLimiter(config) {
  return rateLimit({
    windowMs: minutes(config.sensitiveRateLimitWindowMinutes),
    limit: config.sensitiveRateLimitMaxRequests,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
      error: "SENSITIVE_RATE_LIMIT_EXCEEDED",
      message: "มีคำขอในส่วนสำคัญมากเกินไป กรุณาลองใหม่อีกครั้งในภายหลัง"
    }
  });
}
