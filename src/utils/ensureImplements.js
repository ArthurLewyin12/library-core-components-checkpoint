// JavaScript has no "interface" keyword, so we check the methods ourselves (duck typing).
// If an object doesn't have all the methods of an interface, we throw an error right away,
// when the object is injected, instead of having a strange bug later.
export function ensureImplements(object, interfaceDefinition) {
  if (object === null || typeof object !== "object") {
    throw new TypeError(`Expected an object implementing ${interfaceDefinition.name}`);
  }

  const missing = interfaceDefinition.methods.filter((method) => typeof object[method] !== "function");

  if (missing.length > 0) {
    const className = object.constructor?.name ?? "Object";
    throw new TypeError(`${className} doesn't implement ${interfaceDefinition.name}: missing ${missing.join(", ")}`);
  }

  return object;
}
