const processOAuthCallback = (window: Window) => {
  // The callback and the screen that opened it share an origin, so the callback URL's
  // own origin is the one to scope the message to.
  const { searchParams, origin } = new URL(window.location.href);

  const error = searchParams.get('error');

  if (error) {
    window.opener.postMessage({ error }, origin);
    return;
  }

  window.opener.postMessage(
    { type: 'oauth:complete', code: searchParams.get('code'), state: searchParams.get('state') },
    origin
  );
};

export default processOAuthCallback;
