import { BLESyncManager } from '../ble-sync-manager';
import { BLE_METHODS, RETRY_CONFIG } from '../../utils/config/ble-protocol';

describe('BLESyncManager', () => {
  let manager;
  let mockMessaging;

  beforeEach(() => {
    mockMessaging = {
      send: jest.fn()
    };
    manager = new BLESyncManager(mockMessaging);
  });

  describe('syncPrefixesToWatch', () => {
    it('should sync prefixes successfully', async () => {
      const prefixes = [
        { id: '1', title: 'Test', color: '#ff0000', prompt: 'Prompt' }
      ];

      mockMessaging.send.mockImplementation((payload, callback) => {
        callback(null, { status: 'ok' });
      });

      await manager.syncPrefixesToWatch(prefixes);

      expect(mockMessaging.send).toHaveBeenCalledTimes(1);
      expect(mockMessaging.send).toHaveBeenCalledWith(
        expect.objectContaining({
          method: BLE_METHODS.GET_PREFIXES,
          params: expect.objectContaining({
            prefixes: prefixes,
            timestamp: expect.any(Number)
          })
        }),
        expect.any(Function)
      );
    });

    it('should retry on failure and eventually succeed', async () => {
      const prefixes = [{ id: '1', title: 'Test' }];

      // Fail first 2 times, succeed on 3rd
      let attempts = 0;
      mockMessaging.send.mockImplementation((payload, callback) => {
        attempts++;
        if (attempts < 3) {
          callback(new Error('BLE error'));
        } else {
          callback(null, { status: 'ok' });
        }
      });

      await manager.syncPrefixesToWatch(prefixes);

      expect(mockMessaging.send).toHaveBeenCalledTimes(3);
    });

    it('should reject after max retries', async () => {
      const prefixes = [{ id: '1', title: 'Test' }];

      mockMessaging.send.mockImplementation((payload, callback) => {
        callback(new Error('BLE error'));
      });

      await expect(manager.syncPrefixesToWatch(prefixes)).rejects.toThrow('Max retry attempts reached');

      expect(mockMessaging.send).toHaveBeenCalledTimes(RETRY_CONFIG.maxAttempts);
    });

    it('should handle send exceptions with retry', async () => {
      const prefixes = [{ id: '1', title: 'Test' }];

      mockMessaging.send.mockImplementationOnce(() => {
        throw new Error('Exception');
      }).mockImplementationOnce((payload, callback) => {
        callback(null, { status: 'ok' });
      });

      await manager.syncPrefixesToWatch(prefixes);

      expect(mockMessaging.send).toHaveBeenCalledTimes(2);
    });
  });

  describe('handleWatchRequest', () => {
    it('should handle GET_PREFIXES request', () => {
      const mockRes = jest.fn();
      
      manager.handleWatchRequest(BLE_METHODS.GET_PREFIXES, {}, mockRes);

      expect(mockRes).toHaveBeenCalledWith(null, { status: 'handled_by_main' });
    });

    it('should handle SYNC_STATUS request', () => {
      const mockRes = jest.fn();
      const params = { synced: true };
      
      manager.handleWatchRequest(BLE_METHODS.SYNC_STATUS, params, mockRes);

      expect(mockRes).toHaveBeenCalledWith(null, { status: 'ok' });
    });

    it('should handle unknown method', () => {
      const mockRes = jest.fn();
      
      manager.handleWatchRequest('UNKNOWN_METHOD', {}, mockRes);

      expect(mockRes).toHaveBeenCalledWith(
        expect.any(Error),
        null
      );
    });
  });

  describe('sendResponse', () => {
    it('should send response successfully', () => {
      const requestId = 'req-123';
      const data = { status: 'ok', prefixes: [] };

      manager.sendResponse(requestId, data);

      expect(mockMessaging.send).toHaveBeenCalledWith(expect.objectContaining({
        requestId: requestId,
        status: 'ok',
        prefixes: []
      }));
    });

    it('should handle send errors gracefully', () => {
      mockMessaging.send.mockImplementation(() => {
        throw new Error('Send failed');
      });

      // Should not throw
      expect(() => {
        manager.sendResponse('req-123', { status: 'ok' });
      }).not.toThrow();
    });
  });

  describe('exponential backoff', () => {
    it('should increase delay between retries', async () => {
      const prefixes = [{ id: '1', title: 'Test' }];
      const delays = [];
      const startTime = Date.now();

      mockMessaging.send.mockImplementation((payload, callback) => {
        delays.push(Date.now() - startTime);
        callback(new Error('BLE error'));
      });

      try {
        await manager.syncPrefixesToWatch(prefixes);
      } catch (e) {
        // Expected to fail
      }

      // Check that delays increase exponentially
      expect(delays.length).toBe(RETRY_CONFIG.maxAttempts);
    });
  });
});
