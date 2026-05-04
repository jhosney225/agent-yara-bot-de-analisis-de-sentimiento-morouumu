
```javascript
import Anthropic from "@anthropic-ai/sdk";
import * as readline from "readline";

const client = new Anthropic();

// Sample financial news for demonstration
const sampleNews = [
  "Apple announced record quarterly earnings, beating analyst expectations by 15%",
  "Tech stocks plummet as interest rates rise unexpectedly",
  "Tesla shares soar after successful product launch event",
  "Federal Reserve signals potential rate cuts in coming months",
  "Cryptocurrency market shows signs of recovery after recent crash",
  "Major bank reports significant losses in derivatives trading",
  "Oil prices surge due to geopolitical tensions",
  "Startup ecosystem thrives with record venture capital funding",
  "Unemployment rate hits 20-year low amid strong job market",
  "Stock market volatility increases as inflation concerns persist",
];

interface Message {
  role: "user" | "assistant";
  content: string;
}

async function analyzeSentiment(newsText: string): Promise<string> {
  const systemPrompt = `You are an expert financial sentiment analyzer. Your job is to analyze the sentiment of financial news and provide:
1. Overall sentiment (Positive, Negative, or Neutral)
2. Confidence score (0-100)
3. Key financial indicators mentioned
4. Potential market impact
5. Relevant sectors affected

Be concise and professional in your analysis.`;

  const response = await client.messages.create({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 1024,
    system: systemPrompt,
    messages: [
      {
        role: "user",
        content: `Analyze the sentiment of this financial news: "${newsText}"`,
      },
    ],
  });

  const textContent = response.content[0];
  if (textContent.type === "text") {
    return textContent.text;
  }
  return "Unable to analyze sentiment";
}

async function batchAnalyzeNews(newsList: string[]): Promise<void> {
  console.log("\n📊 BATCH NEWS SENTIMENT ANALYSIS");
  console.log("=".repeat(50));

  let conversationHistory: Message[] = [];

  for (let i = 0; i < newsList.length; i++) {
    const news = newsList[i];
    console.log(`\n📰 News ${i + 1}: ${news}`);
    console.log("-".repeat(50));

    // Add user message to conversation
    conversationHistory.push({
      role: "user",
      content: `Analyze this financial news headline: "${news}"`,
    });

    // Get analysis with conversation history
    const response = await client.messages.create({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: 512,
      system: `You are a financial sentiment analyst. Provide a brief analysis (2-3 sentences) with sentiment (Positive/Negative/Neutral) and confidence (0-100).`,
      messages: conversationHistory,
    });

    const assistantMessage = response.content[0];
    if (assistantMessage.type === "text") {
      const analysis = assistantMessage.text;
      console.log("Analysis:", analysis);
      conversationHistory.push({
        role: "assistant",
        content: analysis,
      });
    }

    // Add a small delay between API calls
    if (i < newsList.length - 1) {
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }
}

async function interactiveMode(): Promise<void> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const conversationHistory: Message[] = [];

  console.log("\n💬 INTERACTIVE SENTIMENT ANALYSIS MODE");
  console.log("=".repeat(50));
  console.log(
    'Enter financial news headlines to analyze (type "exit" to quit)'
  );
  console.log("Type "demo" to see sample headlines\n");

  const systemPrompt = `You are a professional financial news sentiment analyzer. For each piece of news:
1. Determine the sentiment: Positive, Negative, or Neutral
2. Provide a confidence score (0-100%)
3. Identify key financial implications
4. Suggest investment considerations based on the sentiment
Keep responses concise and actionable.`;

  const askQuestion = (): void => {
    rl.question("\n📰 Enter news headline (or 'exit'/'demo'): ", async (input) => {
      input = input.trim();

      if (input.toLowerCase() === "exit") {
        console.log("\nThank you for using the Financial News Sentiment Analyzer!");
        rl.close();
        return;
      }

      if (input.toLowerCase() === "demo") {
        console.log("\n📋 Sample Headlines:");
        sampleNews.forEach((news, index) => {
          console.log(`${index + 1}. ${news}`);
        });
        askQuestion();
        return;
      }

      if (!input) {
        askQuestion();
        return;
      }

      try {
        // Add user message to conversation history
        conversationHistory.push({
          role: "user",
          content: input,
        });

        // Get response with full conversation context
        const response = await client.messages.create({
          model: "claude-3-5-sonnet-20241022",
          max_tokens: 512,
          system: systemPrompt,
          messages: conversationHistory,
        });

        const assistantMessage = response.content[0];
        if (assistantMessage.type === "text") {
          const analysis = assistantMessage.text;
          console.log("\n📊 Analysis:\n", analysis);

          // Add assistant response to conversation history
          conversationHistory.push({
            role: "assistant",
            content: analysis,
          });
        }
      } catch (error) {
        console.error("Error analyzing sentiment:", error);
      }

      askQuestion();
    });
  };

  askQuestion();
}

async function main(): Promise<void> {
  console.