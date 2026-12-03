import { RekognitionClient } from '@aws-sdk/client-rekognition';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { tag } from './lib/tag.js';
import { recordUsage } from './lib/usage.js';

const DEFAULT_REGION = 'us-east-1';

const fail = (error) => ({ ok: false, error });

const getCredentials = ({ awsAccessKeyId, awsSecretAccessKey } = {}) =>
  awsAccessKeyId && awsSecretAccessKey
    ? { accessKeyId: awsAccessKeyId, secretAccessKey: awsSecretAccessKey }
    : null;

// Expects the pathname of an asset in the Contentful Images CDN:
// /<spaceId>/<assetId>/<hash>/<file>
export const parseImagePath = (imagePath) => {
  if (typeof imagePath !== 'string' || !imagePath.startsWith('/')) {
    return null;
  }

  const segments = imagePath.split('/');
  const [, spaceId] = segments;

  if (!spaceId || segments.some((segment) => segment === '..' || segment === '.')) {
    return null;
  }

  return { spaceId };
};

export const handler = async (event, context) => {
  const imagePath = event.body?.imagePath;
  const parsed = parseImagePath(imagePath);

  if (!parsed) {
    return fail('Invalid imagePath.');
  }

  const params = context.appInstallationParameters;
  const credentials = getCredentials(params);

  if (!credentials) {
    return fail('AWS credentials are not configured for this app installation.');
  }

  const region = params.awsRegion || DEFAULT_REGION;

  // TEMPORARY usage tracking, see functions/lib/usage.js. Fails open.
  if (params.usageTableName) {
    try {
      const dynamoClient = new DynamoDBClient({ region, credentials });
      const [count, period] = await recordUsage(
        parsed.spaceId,
        dynamoClient,
        params.usageTableName
      );
      console.log(`Request for ${parsed.spaceId}. Current usage: ${count} in ${period}.`);
    } catch (err) {
      console.error(`Failed to report usage for ${parsed.spaceId}.`, err);
    }
  }

  try {
    const rekognitionClient = new RekognitionClient({ region, credentials });
    const tags = await tag(imagePath, rekognitionClient);

    return { ok: true, data: { tags } };
  } catch (err) {
    return fail(err.message || 'Image tagging failed.');
  }
};
