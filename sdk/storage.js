const fs = require('fs');
const path = require('path');
const { ensureDir } = require('./utils');

function listTopicDirs(rootDir) {
  ensureDir(rootDir);
  return fs.readdirSync(rootDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
}

function listQuizFiles(topicDir) {
  ensureDir(topicDir);
  return fs.readdirSync(topicDir)
    .filter((name) => name.endsWith('.json'))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}

function resolveQuizPath(rootDir, topic, id) {
  return path.join(rootDir, topic, `${id}.json`);
}

module.exports = {
  listTopicDirs,
  listQuizFiles,
  resolveQuizPath
};
