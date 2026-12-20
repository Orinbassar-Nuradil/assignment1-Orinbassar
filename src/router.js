const handlers = require('./handlers');
const { HttpError } = require('./utils');

const routes = [
  {
    path: '/',
    methods: { GET: handlers.getInfo },
  },
  {
    path: '/api/courses',
    methods: { GET: handlers.listCourses, POST: handlers.createCourse },
  },
  {
    path: '/api/courses/:id',
    methods: {
      GET: handlers.getCourse,
      PUT: handlers.replaceCourse,
      PATCH: handlers.updateCourse,
      DELETE: handlers.deleteCourse,
    },
  },
];

// Returns the path parameters, e.g. { id: '...' }, or null if there is no match.
function matchPath(pattern, pathname) {
  const patternParts = pattern.split('/');
  const pathParts = pathname.split('/');
  if (patternParts.length !== pathParts.length) return null;

  const params = {};
  for (const [i, part] of patternParts.entries()) {
    if (part.startsWith(':') && pathParts[i] !== '') {
      params[part.slice(1)] = pathParts[i];
    } else if (part !== pathParts[i]) {
      return null;
    }
  }
  return params;
}

async function handleRequest(req, res) {
  const url = new URL(`http://localhost${req.url}`);

  for (const route of routes) {
    const params = matchPath(route.path, url.pathname);
    if (params === null) continue;

    const handler = route.methods[req.method];
    if (!handler) {
      throw new HttpError(405, 'Method not allowed', {
        headers: { Allow: Object.keys(route.methods).join(', ') },
      });
    }
    await handler(req, res, { params, query: url.searchParams });
    return;
  }
  throw new HttpError(404, 'Route not found');
}

module.exports = { handleRequest };
