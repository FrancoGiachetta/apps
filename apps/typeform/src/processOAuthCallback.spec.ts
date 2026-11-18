import { vi } from 'vitest';
import processOAuthCallback from './processOAuthCallback';

const APP_ORIGIN = 'https://app.ctfcloud.net';

function mockWindow(href: string) {
  return {
    location: { href },
    opener: { postMessage: vi.fn() },
  };
}

describe('processOAuthCallback', () => {
  it('posts the code and state scoped to the app origin, never to a wildcard', () => {
    const window = mockWindow(`${APP_ORIGIN}/?code=abc123&state=xyz`);

    processOAuthCallback(window as any);

    expect(window.opener.postMessage).toHaveBeenCalledWith(
      { type: 'oauth:complete', code: 'abc123', state: 'xyz' },
      APP_ORIGIN
    );
  });

  it('posts an error from the query string scoped to the app origin', () => {
    const window = mockWindow(`${APP_ORIGIN}/?error=access_denied`);

    processOAuthCallback(window as any);

    expect(window.opener.postMessage).toHaveBeenCalledWith({ error: 'access_denied' }, APP_ORIGIN);
  });

  it('derives the target origin from the callback URL rather than hardcoding one', () => {
    const window = mockWindow('http://localhost:3000/?code=abc123&state=xyz');

    processOAuthCallback(window as any);

    expect(window.opener.postMessage).toHaveBeenCalledWith(
      { type: 'oauth:complete', code: 'abc123', state: 'xyz' },
      'http://localhost:3000'
    );
  });
});
