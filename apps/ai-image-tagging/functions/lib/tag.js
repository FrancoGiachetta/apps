import { DetectLabelsCommand } from '@aws-sdk/client-rekognition';

export const IMAGES_BASE = 'https://images.ctfassets.net';

const fetchImage = async (imageUrl) => {
  const res = await fetch(imageUrl);

  if (res.status !== 200) {
    throw new Error(`Non-200 (${res.status}) response for GET ${imageUrl}.`);
  }

  return new Uint8Array(await res.arrayBuffer());
};

export const getDetectParams = (imageData) => ({
  Image: { Bytes: imageData },
  MaxLabels: 10,
  MinConfidence: 70.0,
});

export const tag = async (path, rekognitionClient) => {
  const imageData = await fetchImage(IMAGES_BASE + path);
  const { Labels = [] } = await rekognitionClient.send(
    new DetectLabelsCommand(getDetectParams(imageData))
  );

  return Labels.map((label) => label.Name);
};
