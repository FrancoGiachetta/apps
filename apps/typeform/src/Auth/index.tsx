/* eslint-disable @typescript-eslint/no-non-null-assertion */
import React, { useState, useEffect } from 'react';
import { TypeformOAuth } from './TypeformOAuth';
import { AppExtensionSDK, ConfigAppSDK } from '@contentful/app-sdk';
import { AppConfig } from '../AppConfig';
import { styles } from '../AppConfig/styles';
// @ts-ignore 2307
import logo from '../AppConfig/config-screen-logo.svg';
import { Paragraph, Heading, TextLink } from '@contentful/f36-components';

interface Props {
  sdk: ConfigAppSDK;
}

export default function AuthWrapper({ sdk }: Props) {
  const [connected, setConnected] = useState<boolean | null>(null);

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const actionCall = await sdk.cma.appActionCall.createWithResponse(
          {
            appDefinitionId: sdk.ids.app!,
            appActionId: 'checkStatusAction',
          },
          { parameters: {} }
        );

        const { body } = JSON.parse(actionCall.response.body);
        setConnected(body.connected);
      } catch (_error) {
        setConnected(false);
      }
    };

    checkStatus();
  }, [sdk]);

  useEffect(() => {
    // AppConfig marks the app as ready once it has loaded when connected
    if (!connected) {
      sdk.app.setReady();
    }
  }, [connected, sdk]);

  if (connected) {
    return <AppConfig sdk={sdk} onDisconnected={() => setConnected(false)} />;
  } else {
    return (
      <div>
        <div>
          <div className={styles.background('#262627')}>
            <div className={styles.body}>
              <div className={styles.authConfig}>
                <>
                  <Heading>Connect to Typeform</Heading>
                  <Paragraph className={styles.aboutP}>
                    The{' '}
                    <TextLink
                      href="https://www.typeform.com/"
                      target="_blank"
                      rel="noopener noreferrer">
                      Typeform
                    </TextLink>{' '}
                    app allows you to reference your forms from Typeform without leaving Contentful.
                  </Paragraph>
                </>
                <TypeformOAuth
                  buttonType="primary"
                  sdk={sdk}
                  isFullWidth
                  onConnected={() => setConnected(true)}
                />
              </div>
            </div>
            <div className={styles.icon}>
              <img src={logo} alt="typeform logo" />
            </div>
          </div>
        </div>
      </div>
    );
  }
}
