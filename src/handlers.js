const crypto = require('crypto');
const { readAll, writeAll, runExclusive } = require('./storage');
const { validateCourse, pickCourseFields } = require('./validate');
const { HttpError, sendJson, readBody, parseJsonObject } = require('./utils');

const API_INFO = {
  fullName: 'Orinbassar Nuradil',
  group: 'SE-2533',
  variant: 6,
  resource: 'courses',
  endpoints: [
    'GET /',
    'GET /api/courses',
    'GET /api/courses?level=<value>',
    'GET /api/courses/:id',
    'POST /api/courses',
    'PUT /api/courses/:id',
    'PATCH /api/courses/:id',
    'DELETE /api/courses/:id',
  ],
};

function findCourseIndex(courses, id) {
  const index = courses.findIndex((course) => course.id === id);
  if (index === -1) throw new HttpError(404, 'Course not found');
  return index;
}

function parseCourse(text, options) {
  const body = parseJsonObject(text);
  const details = validateCourse(body, options);
  if (details.length > 0) {
    throw new HttpError(400, 'Validation failed', { details });
  }
  return pickCourseFields(body);
}

function getInfo(req, res) {
  sendJson(res, 200, { data: API_INFO });
}

async function listCourses(req, res, { query }) {
  let courses = await runExclusive(readAll);
  const level = query.get('level');
  if (level !== null) {
    courses = courses.filter(
      (course) => course.level.toLowerCase() === level.toLowerCase()
    );
  }
  sendJson(res, 200, { count: courses.length, data: courses });
}

async function getCourse(req, res, { params }) {
  const courses = await runExclusive(readAll);
  sendJson(res, 200, { data: courses[findCourseIndex(courses, params.id)] });
}

async function createCourse(req, res) {
  const fields = parseCourse(await readBody(req));
  const now = new Date().toISOString();
  const course = {
    id: crypto.randomUUID(),
    ...fields,
    createdAt: now,
    updatedAt: now,
  };

  await runExclusive(async () => {
    const courses = await readAll();
    courses.push(course);
    await writeAll(courses);
  });
  sendJson(res, 201, { data: course }, { Location: `/api/courses/${course.id}` });
}

async function replaceCourse(req, res, { params }) {
  const text = await readBody(req);

  const course = await runExclusive(async () => {
    const courses = await readAll();
    const index = findCourseIndex(courses, params.id);
    const fields = parseCourse(text);
    courses[index] = {
      id: courses[index].id,
      ...fields,
      createdAt: courses[index].createdAt,
      updatedAt: new Date().toISOString(),
    };
    await writeAll(courses);
    return courses[index];
  });
  sendJson(res, 200, { data: course });
}

async function updateCourse(req, res, { params }) {
  const text = await readBody(req);

  const course = await runExclusive(async () => {
    const courses = await readAll();
    const index = findCourseIndex(courses, params.id);
    const fields = parseCourse(text, { partial: true });
    courses[index] = {
      ...courses[index],
      ...fields,
      updatedAt: new Date().toISOString(),
    };
    await writeAll(courses);
    return courses[index];
  });
  sendJson(res, 200, { data: course });
}

async function deleteCourse(req, res, { params }) {
  await runExclusive(async () => {
    const courses = await readAll();
    courses.splice(findCourseIndex(courses, params.id), 1);
    await writeAll(courses);
  });
  res.writeHead(204);
  res.end();
}

module.exports = {
  getInfo,
  listCourses,
  getCourse,
  createCourse,
  replaceCourse,
  updateCourse,
  deleteCourse,
};
