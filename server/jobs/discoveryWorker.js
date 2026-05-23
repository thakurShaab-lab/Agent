const { discoveryQueue } = require('./auditQueue');
const WebsiteDiscovery = require('../services/websiteDiscovery');
const Website = require('../models/Website');

const discovery = new WebsiteDiscovery();

async function processDiscoveryJob(job) {
  const { keyword, location, source, userId, limit = 20 } = job.data;

  try {
    let websites = [];

    if (source === 'google') {
      websites = await discovery.discoverFromGoogle(keyword, location, limit);
    } else if (source === 'directory') {
      websites = await discovery.discoverFromDirectories(keyword, location, limit);
    }

    // Save discovered websites
    const savedWebsites = [];
    for (const website of websites) {
      const existing = await Website.findOne({ url: website.url });
      if (!existing) {
        const newWebsite = new Website({
          ...website,
          userId: userId || null,
          keywords: [keyword, location].filter(Boolean)
        });
        await newWebsite.save();
        savedWebsites.push(newWebsite);
      }
    }

    console.log(`Discovery job ${job.id} completed: ${savedWebsites.length} saved`);
    return { success: true, discovered: savedWebsites.length, total: websites.length };
  } catch (error) {
    console.error(`Discovery job ${job.id} failed:`, error.message);
    throw error;
  }
}

// Listen for jobs on the discovery queue
discoveryQueue.on('job', (job) => {
  processDiscoveryJob(job).catch((err) =>
    console.error('Unhandled discovery job error:', err.message)
  );
});

module.exports = { processDiscoveryJob };
