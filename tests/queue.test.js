const assert = require('assert');
const { createQueue } = require('../sdk/queue');

(async () => {
  const processed = [];
  const queue = createQueue({
    worker: async (payload) => {
      await new Promise((resolve) => setTimeout(resolve, 20));
      processed.push(payload.name);
      if (payload.fail) throw new Error('Intentional failure');
      return { ok: true, name: payload.name };
    }
  });

  const a = queue.enqueue({ name: 'a' });
  const b = queue.enqueue({ name: 'b', fail: true });
  const c = queue.enqueue({ name: 'c' });

  await new Promise((resolve) => setTimeout(resolve, 150));

  assert.deepStrictEqual(processed, ['a', 'b', 'c']);
  assert.strictEqual(queue.getStatus(a.submissionId).status, 'completed');
  assert.strictEqual(queue.getStatus(b.submissionId).status, 'failed');
  assert.strictEqual(queue.getStatus(c.submissionId).status, 'completed');
  console.log('queue.test.js passed');
})();
