import type {
  FunctionEventContext,
  FunctionEventHandler,
  FunctionTypeEnum,
  AppActionRequest,
} from '@contentful/node-apps-toolkit';
import { BASE_URL } from './helpers/constants';

type AppActionParameters = {
  token: string;
};

export const handler: FunctionEventHandler<FunctionTypeEnum.AppActionCall> = async (
  event: AppActionRequest<'Custom', AppActionParameters>,
  _context: FunctionEventContext
) => {
  const { token } = event.body;

  const response = await fetch(`${BASE_URL}/workspaces`, {
    headers: {
      Authorization: 'Bearer ' + token,
    },
  });

  if (!response.ok) {
    let details: unknown;

    try {
      details = await response.json();
    } catch (e) {
      details = 'Details could not be parsed';
    }

    return {
      status: response.status,
      body: { message: `Non-200 (${response.status}) response for GET Request`, details },
    };
  }

  return {
    status: 200,
    body: { workspaces: await response.json() },
  };
};
