import type {
  Request,
  Response,
  NextFunction,
} from "express";

export function requireAdmin(
  _req: Request,
  res: Response,
  next: NextFunction
) {

  const user = res.locals.user;

  if (!user) {

    res.status(401).json({
      message: "Please log in first.",
    });

    return;

  }

  if (user.role !== "admin") {

    res.status(403).json({
      message: "Admin access required.",
    });

    return;

  }

  next();

}