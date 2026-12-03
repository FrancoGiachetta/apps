// TEMPORARY: usage tracking carried over from the Lambda. It is not meant to
// ship in the final version. Everything is isolated behind `recordUsage` so it
// can be removed together with its call in tagImage.js.
import { UpdateItemCommand } from '@aws-sdk/client-dynamodb';

const startOfMonthUtcSeconds = (now = new Date()) =>
  Math.floor(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1) / 1000);

export const recordUsage = async (spaceId, dynamoClient, tableName) => {
  const period = startOfMonthUtcSeconds();

  const { Attributes } = await dynamoClient.send(
    new UpdateItemCommand({
      TableName: tableName,
      Key: { period: { N: String(period) }, spaceId: { S: spaceId } },
      UpdateExpression: 'SET #attr = if_not_exists(#attr, :zero) + :incr',
      ExpressionAttributeNames: { '#attr': 'reqs' },
      ExpressionAttributeValues: { ':incr': { N: '1' }, ':zero': { N: '0' } },
      ReturnValues: 'ALL_NEW',
    })
  );

  const reqs = Attributes && Attributes.reqs && Number(Attributes.reqs.N);

  if (!reqs) {
    throw new Error(`Failed to report usage for ${spaceId}.`);
  }

  return [reqs, period];
};
