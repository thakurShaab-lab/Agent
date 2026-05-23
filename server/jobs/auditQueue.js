// In-memory job queue (replaces Redis/BullMQ)
const EventEmitter = require('events');

class SimpleQueue extends EventEmitter {
  constructor(name) {
    super();
    this.name = name;
    this.jobs = [];
    this.jobIdCounter = 1;
  }

  async add(jobName, data) {
    const job = {
      id: String(this.jobIdCounter++),
      name: jobName,
      data,
      createdAt: new Date()
    };
    this.jobs.push(job);
    this.emit('job', job);
    return job;
  }
}

// Create queues
const auditQueue = new SimpleQueue('audit-queue');
const emailQueue = new SimpleQueue('email-queue');
const discoveryQueue = new SimpleQueue('discovery-queue');

module.exports = {
  auditQueue,
  emailQueue,
  discoveryQueue
};
