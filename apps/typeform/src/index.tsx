import React from 'react';
import { render } from 'react-dom';
import {
  init,
  locations,
  AppExtensionSDK,
  FieldExtensionSDK,
  DialogExtensionSDK,
  ConfigAppSDK,
  DialogAppSDK,
  FieldAppSDK,
} from '@contentful/app-sdk';
import Authentication from './Auth';
import { TypeFormField } from './Field/TypeFormField';
import { TypeformPreviewWidget } from './TypeFormWidget';
import './index.scss';

const callbackParams = new URLSearchParams(window.location.search);
const isOAuthCallback =
  (callbackParams.has('code') && callbackParams.has('state')) || callbackParams.has('error');

// OAuth callback handler - this runs when the OAuth popup redirects back to the app
if (window.opener && isOAuthCallback) {
  const error = callbackParams.get('error');

  // The popup and the screen that opened it share an origin
  window.opener.postMessage(
    error
      ? { error }
      : {
          type: 'oauth:complete',
          code: callbackParams.get('code'),
          state: callbackParams.get('state'),
        },
    window.location.origin
  );
} else {
  init((sdk) => {
    if (sdk.location.is(locations.LOCATION_APP_CONFIG)) {
      render(<Authentication sdk={sdk as ConfigAppSDK} />, document.getElementById('root'));
    } else if (sdk.location.is(locations.LOCATION_DIALOG)) {
      render(
        <TypeformPreviewWidget sdk={sdk as DialogAppSDK} />,
        document.getElementById('root')
      );
    } else if (sdk.location.is(locations.LOCATION_ENTRY_FIELD)) {
      render(
        <TypeFormField sdk={sdk as ConfigAppSDK & FieldAppSDK} />,
        document.getElementById('root')
      );
    }
  });
}
