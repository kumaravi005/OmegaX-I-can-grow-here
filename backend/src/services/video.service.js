const { env } = require("../config/env");

async function createVideoRoom(sessionId) {
  if (!env.wherebyApiKey) {
    return `${env.baseUrl}/video/omegax-${sessionId}`;
  }

  return `${env.baseUrl}/video/omegax-${sessionId}`;
}

module.exports = { createVideoRoom };
