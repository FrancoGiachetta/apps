import React, { useEffect, useState } from 'react';
import { BaseAppSDK } from '@contentful/app-sdk';
import { Button } from '@contentful/f36-components';

interface Props {
  sdk: Pick<BaseAppSDK, 'cma' | 'ids' | 'notifier'>;
  isFullWidth: boolean;
  buttonType?: 'primary' | 'positive' | 'negative' | 'secondary' | 'transparent' | undefined;
  onConnected: () => void;
}

export function TypeformOAuth({ sdk, onConnected, buttonType, isFullWidth, ...rest }: Props) {
  const [oauthWindow, setOAuthWindow] = useState<Window | null>(null);

  useEffect(() => {
    if (oauthWindow === null) {
      return;
    }

    const handleOAuthMessage = async ({ data, source, origin }: MessageEvent) => {
      if (source !== oauthWindow || origin !== window.location.origin) {
        return;
      }

      const { type, code, state, error } = data;

      if (error) {
        console.error('There was an error authenticating. Please try again.');
        sdk.notifier.error('There was an error authenticating with Typeform. Please try again.');
        oauthWindow.close();
      } else if (type === 'oauth:complete') {
        try {
          const actionCall = await sdk.cma.appActionCall.createWithResponse(
            {
              appDefinitionId: sdk.ids.app!,
              appActionId: 'completeOauthAction',
            },
            { parameters: { code, state } }
          );

          const { status, body } = JSON.parse(actionCall.response.body);

          if (status !== 200) {
            throw new Error(body.message);
          }

          onConnected();
        } catch (e) {
          console.error('Failed to complete the OAuth flow:', e);
          sdk.notifier.error('There was an error authenticating with Typeform. Please try again.');
        } finally {
          oauthWindow.close();
        }
      }
    };

    window.addEventListener('message', handleOAuthMessage);
    return () => window.removeEventListener('message', handleOAuthMessage);
  }, [oauthWindow, onConnected, sdk]);

  const executeOauth = async () => {
    try {
      const actionCall = await sdk.cma.appActionCall.createWithResponse(
        {
          appDefinitionId: sdk.ids.app!,
          appActionId: 'initiateOauthAction',
        },
        { parameters: {} }
      );

      const { authorizationUrl } = JSON.parse(actionCall.response.body).body;

      setOAuthWindow(
        window.open(authorizationUrl, 'Typeform Contentful', 'left=150,top=10,width=800,height=900')
      );
    } catch (e) {
      console.error('Failed to initiate the OAuth flow:', e);
      sdk.notifier.error('Failed to initiate the Typeform OAuth flow. Please try again.');
    }
  };

  return (
    <Button onClick={executeOauth} isFullWidth={isFullWidth} variant={buttonType} {...rest}>
      Sign in to Typeform
    </Button>
  );
}
