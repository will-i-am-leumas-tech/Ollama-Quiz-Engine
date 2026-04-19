const { createId } = require('./utils');

function createQueue({ worker, concurrency = 1 } = {}) {
  const jobs = [];
  const statuses = new Map();
  let active = 0;

  async function processNext() {
    if (active >= concurrency || jobs.length === 0) return;
    const job = jobs.shift();
    active += 1;
    statuses.set(job.submissionId, { submissionId: job.submissionId, status: 'grading' });

    try {
      const result = await worker(job.payload);
      statuses.set(job.submissionId, {
        submissionId: job.submissionId,
        status: 'completed',
        result
      });
    } catch (error) {
      statuses.set(job.submissionId, {
        submissionId: job.submissionId,
        status: 'failed',
        error: error.message
      });
    } finally {
      active -= 1;
      if (jobs.length > 0) setImmediate(processNext);
    }
  }

  function enqueue(payload) {
    const submissionId = createId('sub');
    jobs.push({ submissionId, payload, createdAt: Date.now() });
    statuses.set(submissionId, {
      submissionId,
      status: 'queued',
      queuePosition: jobs.length
    });
    setImmediate(processNext);
    return { submissionId, status: 'queued', queuePosition: jobs.length };
  }

  function getStatus(submissionId) {
    return statuses.get(submissionId) || null;
  }

  function getQueueSnapshot() {
    return {
      active,
      queued: jobs.map((job, index) => ({ submissionId: job.submissionId, queuePosition: index + 1 })),
      totalStatuses: statuses.size
    };
  }

  return {
    enqueue,
    processNext,
    getStatus,
    getQueueSnapshot
  };
}

module.exports = {
  createQueue
};
