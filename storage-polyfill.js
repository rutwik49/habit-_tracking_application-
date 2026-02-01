// Storage polyfill for local development
// This provides the same storage API that's available in Claude artifacts
// but uses browser localStorage as the backend

if (typeof window !== 'undefined' && !window.storage) {
  window.storage = {
    /**
     * Get a value from storage
     * @param {string} key - The key to retrieve
     * @param {boolean} shared - Whether this is shared storage (default: false)
     * @returns {Promise<{key: string, value: string, shared: boolean} | null>}
     */
    async get(key, shared = false) {
      try {
        const storageKey = shared ? `shared_${key}` : key;
        const value = localStorage.getItem(storageKey);
        if (value === null) {
          throw new Error('Key not found');
        }
        return {
          key,
          value,
          shared
        };
      } catch (error) {
        throw error;
      }
    },

    /**
     * Set a value in storage
     * @param {string} key - The key to set
     * @param {string} value - The value to store
     * @param {boolean} shared - Whether this is shared storage (default: false)
     * @returns {Promise<{key: string, value: string, shared: boolean} | null>}
     */
    async set(key, value, shared = false) {
      try {
        const storageKey = shared ? `shared_${key}` : key;
        localStorage.setItem(storageKey, value);
        return {
          key,
          value,
          shared
        };
      } catch (error) {
        console.error('Storage set error:', error);
        return null;
      }
    },

    /**
     * Delete a value from storage
     * @param {string} key - The key to delete
     * @param {boolean} shared - Whether this is shared storage (default: false)
     * @returns {Promise<{key: string, deleted: boolean, shared: boolean} | null>}
     */
    async delete(key, shared = false) {
      try {
        const storageKey = shared ? `shared_${key}` : key;
        localStorage.removeItem(storageKey);
        return {
          key,
          deleted: true,
          shared
        };
      } catch (error) {
        console.error('Storage delete error:', error);
        return null;
      }
    },

    /**
     * List all keys matching a prefix
     * @param {string} prefix - The prefix to match (default: '')
     * @param {boolean} shared - Whether this is shared storage (default: false)
     * @returns {Promise<{keys: string[], prefix: string, shared: boolean} | null>}
     */
    async list(prefix = '', shared = false) {
      try {
        const keys = [];
        const storagePrefix = shared ? `shared_${prefix}` : prefix;
        
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && key.startsWith(storagePrefix)) {
            keys.push(shared ? key.replace('shared_', '') : key);
          }
        }
        
        return {
          keys,
          prefix,
          shared
        };
      } catch (error) {
        console.error('Storage list error:', error);
        return null;
      }
    }
  };

  console.log('✅ Storage polyfill loaded successfully');
}
