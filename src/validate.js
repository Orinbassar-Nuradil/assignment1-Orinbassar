const LEVELS = ['beginner', 'intermediate', 'advanced'];

const FIELDS = {
  title: {
    required: true,
    isValid: (value) => typeof value === 'string' && value.trim() !== '',
    message: 'title must be a non-empty string',
  },
  instructor: {
    required: false,
    isValid: (value) => typeof value === 'string',
    message: 'instructor must be a string',
  },
  level: {
    required: true,
    isValid: (value) => LEVELS.includes(value),
    message: `level must be one of: ${LEVELS.join(', ')}`,
  },
  credits: {
    required: false,
    isValid: (value) => Number.isInteger(value) && value >= 1 && value <= 10,
    message: 'credits must be an integer from 1 to 10',
  },
};

// Returns every problem found. With partial = true (PATCH),
// missing required fields are not reported.
function validateCourse(body, { partial = false } = {}) {
  const errors = [];
  for (const [name, rule] of Object.entries(FIELDS)) {
    if (!Object.hasOwn(body, name)) {
      if (rule.required && !partial) errors.push(`${name} is required`);
    } else if (!rule.isValid(body[name])) {
      errors.push(rule.message);
    }
  }
  return errors;
}

// Keeps only the known fields, so id, createdAt, updatedAt
// and unknown fields sent by the client are dropped.
function pickCourseFields(body) {
  const fields = {};
  for (const name of Object.keys(FIELDS)) {
    if (Object.hasOwn(body, name)) fields[name] = body[name];
  }
  return fields;
}

module.exports = { validateCourse, pickCourseFields };
