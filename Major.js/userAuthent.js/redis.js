const { createClient } = require("redis");

let redisclient;

if (process.env.REDIS_URL) {
  redisclient = createClient({ url: process.env.REDIS_URL });
  redisclient.on("error", (error) => console.error("Redis error:", error.message));
} else {
  console.warn("⚠️  REDIS_URL is not set in .env. Falling back to an in-memory token store for local development.");
  const memoryStore = new Map();
  redisclient = {
    isOpen: true,
    connect: async () => {},
    disconnect: async () => {},
    quit: async () => {},
    set: async (key, val) => {
      memoryStore.set(key, val);
      return "OK";
    },
    exists: async (key) => {
      return memoryStore.has(key) ? 1 : 0;
    },
    expireAt: async (key, timestampInSeconds) => {
      const ttlMs = timestampInSeconds * 1000 - Date.now();
      if (ttlMs > 0) {
        setTimeout(() => memoryStore.delete(key), ttlMs);
      } else {
        memoryStore.delete(key);
      }
      return 1;
    },
  };
}

module.exports = redisclient;
