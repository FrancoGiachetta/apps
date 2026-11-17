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

const makeError = (res: Response) => {
  const error: Error = new Error(`Non-200 (${res.status}) response for GET Request`);

  try {
    error.cause = res.json();
  } catch (e) {
    error.cause = 'Details could not be parsed';
  }

  return error;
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
    const error = makeError(response);
    throw error;
  }

  return {
    worksapces: await response.json(),
  };
};
