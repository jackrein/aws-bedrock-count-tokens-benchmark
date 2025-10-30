import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';
import { BedrockRuntimeClient, CountTokensCommand } from '@aws-sdk/client-bedrock-runtime';

const client = new BedrockRuntimeClient({});
const MODEL_ID = 'anthropic.claude-sonnet-4-20250514-v1:0';

const TEST_SIZES = {
  small: 5000,
  medium: 50000,
  large: 100000,
  extraLarge: 150000,
  superExtraLarge: 200000
};

const sampleParagraphs = [
  'The rapid advancement of technology has fundamentally transformed every aspect of modern society. From communication and transportation to healthcare and entertainment, digital innovation continues to reshape how we live, work, and interact with one another. Artificial intelligence, machine learning, and quantum computing represent the next frontier of technological progress, promising solutions to previously intractable problems while raising important ethical questions about the future of humanity.',
  
  'Climate change presents one of the most significant challenges facing our planet today. Rising global temperatures, melting ice caps, extreme weather events, and shifting ecosystems demand urgent action from governments, corporations, and individuals worldwide. Renewable energy sources, sustainable agriculture practices, and carbon capture technologies offer potential pathways toward a more environmentally responsible future, though implementation requires unprecedented levels of international cooperation and commitment.',
  
  'The global economy operates as an interconnected network of trade, finance, and production systems spanning every continent. Market dynamics, monetary policy, technological disruption, and geopolitical tensions all influence economic outcomes at local, regional, and international scales. Understanding these complex relationships helps policymakers design interventions that promote prosperity, reduce inequality, and maintain financial stability in an increasingly uncertain world.',
  
  'Education systems around the world face mounting pressure to adapt to rapidly changing skill requirements and technological capabilities. Traditional pedagogical approaches are being supplemented or replaced by online learning platforms, personalized instruction methods, and interactive educational technologies. The challenge lies in ensuring equitable access to quality education while preparing students for careers that may not yet exist in industries still being imagined.',
  
  'Healthcare advances over the past century have dramatically increased human lifespans and quality of life across most developed nations. Innovations in medical imaging, surgical techniques, pharmaceutical development, and genetic research continue to push the boundaries of what is possible in treating and preventing disease. However, rising costs, access disparities, and ethical dilemmas surrounding new technologies require careful consideration as we chart the future course of medical science.',
  
  'Space exploration captures human imagination and drives technological innovation in ways few other endeavors can match. Recent achievements by government space agencies and private companies have rekindled public interest in missions to the Moon, Mars, and beyond. The scientific knowledge gained from studying our solar system and the broader universe informs our understanding of Earth itself while inspiring new generations to pursue careers in science and engineering.',
  
  'Urbanization trends show that more than half of the global population now lives in cities, with that proportion expected to increase substantially in coming decades. Modern urban planning must balance competing demands for housing, transportation infrastructure, green spaces, and economic development while addressing environmental concerns and social equity issues. Smart city technologies offer tools for optimizing resource allocation and improving quality of life for residents.',
  
  'The proliferation of social media platforms has revolutionized how people connect, share information, and engage with current events. These digital spaces facilitate unprecedented global communication but also raise concerns about privacy, misinformation, mental health impacts, and the quality of public discourse. Understanding the societal implications of social media requires ongoing research and thoughtful policy responses that protect individual rights while promoting healthy online communities.',
  
  'Biotechnology innovations are unlocking new possibilities in medicine, agriculture, and environmental conservation. Gene editing tools like CRISPR enable precise modifications to DNA, potentially eliminating hereditary diseases and enhancing crop resilience. Meanwhile, synthetic biology approaches allow scientists to design organisms with novel capabilities for producing pharmaceuticals, cleaning pollution, or generating renewable materials. These powerful technologies demand robust ethical frameworks and regulatory oversight.',
  
  'Cybersecurity has become a critical concern for individuals, businesses, and governments as digital systems increasingly control essential infrastructure and services. Sophisticated threat actors employ constantly evolving techniques to compromise networks, steal data, and disrupt operations. Defending against these attacks requires not only technical solutions but also organizational policies, user education, and international cooperation to establish norms and consequences for malicious cyber activities.'
];

async function countTokens(text) {
  const command = new CountTokensCommand({
    modelId: MODEL_ID,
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
  return response.inputTokens;
}

async function generateContentForTarget(targetTokens, sizeName, previousContent = null) {
  let content = [];
  let currentTokens = 0;
  let iteration = 0;
  let lastValidContent = null;
  let lastValidTokens = 0;
  
  console.log(`\nGenerating ${sizeName}: Target ${targetTokens} tokens`);
  
  if (previousContent) {
    const previousTokens = await countTokens(previousContent);
    console.log(`  Starting from previous content: ${previousTokens} tokens`);
    content = previousContent.split('\n\n');
    currentTokens = previousTokens;
    lastValidContent = previousContent;
    lastValidTokens = previousTokens;
    iteration = content.length;
  }
    
  while (currentTokens < targetTokens) {
    content.push(sampleParagraphs[iteration % sampleParagraphs.length]);
    iteration++;
    
    if (iteration % 100 === 0) {
      const text = content.join('\n\n');
      
      try {
        currentTokens = await countTokens(text);
        lastValidContent = text;
        lastValidTokens = currentTokens;
        console.log(`  Iteration ${iteration}: ${currentTokens} tokens (${text.length} chars)`);
        
        if (currentTokens >= targetTokens) {
          break;
        }
      } catch (error) {
        if (error.name === 'ValidationException') {
          console.log(`  Exceeded token limit, using last valid content with ${lastValidTokens} tokens`);
          return lastValidContent;
        }
        throw error;
      }
    }
  }
  
  const finalText = content.join('\n\n');
  
  try {
    const finalTokens = await countTokens(finalText);
    console.log(`  Final: ${finalTokens} tokens (${finalText.length} chars)`);
    return finalText;
  } catch (error) {
    if (error.name === 'ValidationException') {
      console.log(`  Using last valid content with ${lastValidTokens} tokens`);
      return lastValidContent;
    }
    throw error;
  }
}

async function main() {
  mkdirSync('data', { recursive: true });
  
  console.log('Generating test data files...');
  
  let previousContent = null;
  
  for (const [sizeName, targetTokens] of Object.entries(TEST_SIZES)) {
    const content = await generateContentForTarget(targetTokens, sizeName, previousContent);
    const filepath = join('data', `${sizeName}.txt`);
    writeFileSync(filepath, content);
    console.log(`  Saved to: ${filepath}\n`);
    previousContent = content;
  }
  
  console.log('All test data files generated successfully!');
}

main();
