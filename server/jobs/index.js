// Initialize all workers and schedulers
require('./auditWorker');
require('./emailWorker');
require('./discoveryWorker');
require('./scheduler');

console.log('All job workers and schedulers initialized');
