import { afterEach, describe, expect, it, vi } from 'vitest';
import { createLogger } from '@/shared/logger';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('createLogger', () => {
  it('prefixes console output with the channel tag', () => {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const log = createLogger('Content:');
    log.warn('hello', 42);

    expect(spy).toHaveBeenCalledTimes(1);
    const args = spy.mock.calls[0];
    expect(args[0]).toBe('[YOUTUBE]');
    expect(args[2]).toBe('Content:');
    expect(args[3]).toBe('hello');
    expect(args[4]).toBe(42);
  });

  it('omits the prefix argument when empty', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const log = createLogger('');
    log.error('boom');

    const args = spy.mock.calls[0];
    expect(args[0]).toBe('[YOUTUBE]');
    expect(args[2]).toBe('boom');
    expect(args).toHaveLength(3);
  });

  it('exposes leveled methods', () => {
    const log = createLogger('x');
    expect(typeof log.debug).toBe('function');
    expect(typeof log.log).toBe('function');
    expect(typeof log.info).toBe('function');
    expect(typeof log.warn).toBe('function');
    expect(typeof log.error).toBe('function');
  });
});
