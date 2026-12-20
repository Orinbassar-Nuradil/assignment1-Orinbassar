const http = require('http');
const { handleRequest } = require('./router');
const { HttpError, sendError } = require('./utils');
const { readAll, runExclusive } = require('./storage');

const PORT = process.env.PORT || 3000;

function logRequest(req, res) {
  const startedAt = Date.now();
  res.on('finish', () => {
    const now = new Date();
    const duration = now.getTime() - startedAt;
    console.log(
      `[${now.toISOString()}] ${req.method} ${req.url} ${res.statusCode} - ${duration}ms`
    );
  });
}

function handleError(error, res) {
  if (error instanceof HttpError) {
    sendError(res, error);
    return;
  }
  console.error(error);
  sendError(res, { status: 500, message: 'Internal server error' });
}

const server = http.createServer(async (req, res) => {
  logRequest(req, res);
  try {
    await handleRequest(req, res);
  } catch (error) {
    handleError(error, res);
  }
});

server.listen(PORT, async () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  try {
    // Reading creates data/courses.json if it is missing.
    await runExclusive(readAll);
  } catch (error) {
    console.error(error);
  }
});
