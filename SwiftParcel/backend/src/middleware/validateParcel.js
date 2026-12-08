const ALLOWED_SERVICES = ['standard', 'express'];

export function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType } = req.body || {};

  if (typeof destinationCity !== 'string' || destinationCity.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'destinationCity is required and must be a non-empty string',
    });
  }

  const parsedWeight = Number(weightKg);
  if (
    weightKg === undefined ||
    weightKg === null ||
    weightKg === '' ||
    typeof weightKg === 'boolean' ||
    !Number.isFinite(parsedWeight) ||
    parsedWeight <= 0
  ) {
    return res.status(400).json({
      success: false,
      message: 'weightKg must be a valid positive number',
    });
  }

  if (!ALLOWED_SERVICES.includes(serviceType)) {
    return res.status(400).json({
      success: false,
      message: "serviceType must be either 'standard' or 'express'",
    });
  }

  return next();
}
