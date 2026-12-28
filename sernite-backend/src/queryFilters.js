import mongoose from 'mongoose';

const logicalOperators = new Set(['$and', '$or', '$nor']);

function trustNestedOperators(value) {
  if (Array.isArray(value)) {
    value.forEach(trustNestedOperators);
    return;
  }
  if (value === null || typeof value !== 'object' || value instanceof Date || value instanceof RegExp) return;
  if (Object.keys(value).some((key) => key.startsWith('$') && !logicalOperators.has(key))) {
    mongoose.trusted(value);
    return;
  }
  Object.values(value).forEach(trustNestedOperators);
}

export function trustedFilter(filter) {
  trustNestedOperators(filter);
  return mongoose.trusted(filter);
}
