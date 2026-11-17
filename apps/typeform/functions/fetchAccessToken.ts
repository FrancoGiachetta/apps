import type {
  FunctionEventContext,
  FunctionEventHandler,
  FunctionTypeEnum,
  AppActionRequest,
} from '@contentful/node-apps-toolkit';
import { BASE_URL } from './helpers/constants';

const ENDPOINT = `${BASE_URL}/oauth/token`;

type FetchAccessTokenParameters = {
  code: string;
  origin: string;
};

type InstallationParameters = {
  clientId: string;
  clientSecret: string;
};

export const handler: FunctionEventHandler<FunctionTypeEnum.AppActionCall> = async (
  event: AppActionRequest<'Custom', FetchAccessTokenParameters>,
  context: FunctionEventContext
) => {
  const { code, origin } = event.body;
  const { clientId, clientSecret } = context.appInstallationParameters as InstallationParameters;

  if (!code) {
    return { status: 400, body: { message: 'No code was provided' } };
  }

  const body =
    `grant_type=authorization_code&code=${code}&client_id=${clientId}&` +
    `client_secret=${clientSecret}&redirect_uri=${encodeURIComponent(origin)}/callback`;

  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body,
  });

  if (!response.ok) {
    console.error('Typeform token exchange failed, got response:', response.status);
    throw new Error('Typeform token exchange failed');
  }

  const { access_token, expires_in } = await response.json();

  return { status: 200, body: { access_token, expires_in } };
};
