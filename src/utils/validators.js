// Validation helpers used by the models and the factories

export function requireString(value, fieldName) {
  if (typeof value !== "string" || value.trim() === "") {
    throw new TypeError(`${fieldName} must be a non-empty string`);
  }
  return value.trim();
}

export function requirePositiveInteger(value, fieldName) {
  if (!Number.isInteger(value) || value <= 0) {
    throw new TypeError(`${fieldName} must be a positive integer`);
  }
  return value;
}

export function requireEmail(value) {
  const email = requireString(value, "email");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new TypeError(`"${email}" is not a valid email`);
  }
  return email;
}

export function requireOneOf(value, allowed, fieldName) {
  if (!allowed.includes(value)) {
    throw new TypeError(`${fieldName} must be one of: ${allowed.join(", ")}`);
  }
  return value;
}
