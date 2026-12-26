import { AppError } from "../utils/AppError.js";

export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse({ body: req.body, params: req.params, query: req.query });
  if (!result.success) {
    const message = result.error.issues.map((issue) =>
      `${issue.path.slice(1).join(".") || "request"}: ${issue.message}`
    ).join("; ");
    return next(new AppError(message, 400));
  }
  req.validated = result.data;
  if (result.data.body) req.body = result.data.body;
  if (result.data.params) req.params = result.data.params;
  next();
};
