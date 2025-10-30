import { BedrockRuntimeClient, CountTokensCommand } from '@aws-sdk/client-bedrock-runtime';

const client = new BedrockRuntimeClient({});

export async function countTokens(modelId, text) {
  const startTime = Date.now();

  const command = new CountTokensCommand({
    modelId,
    input: {
      converse: {
        messages: [
          {
            role: 'user',
            content: [{ text }]
          }
        ]
      }
    }
  });

  const response = await client.send(command);
  const endTime = Date.now();

  return {
    tokenCount: response.inputTokens,
    latency: endTime - startTime,
    timestamp: new Date().toISOString()
  };
}
