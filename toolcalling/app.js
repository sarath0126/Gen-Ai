import readline from "node:readline/promises";
import Groq from "groq-sdk";
import axios from "axios";
import dotenv from "dotenv";
dotenv.config();

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

async function main() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

  const messages = [
    {
      role: "system",
      content: `You are a Smart Personal assistant who can answer real-time questions using web search. 
      Available tools:
      1. webSearch({ query: string })`,
    },
  ];

  while (true) {
    const question = await rl.question("You: ");

    if (question === "bye") break;

    messages.push({ role: "user", content: question });

    while (true) {
      const completions = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages,
        temperature: 0,
        tools: [
          {
            type: "function",
            function: {
              name: "webSearch",
              description: "Search latest information on the internet",
              parameters: {
                type: "object",
                properties: {
                  query: {
                    type: "string",
                    description: "Query to search online",
                  },
                },
                required: ["query"],
              },
            },
          },
        ],
        tool_choice: "auto",
      });

      messages.push(completions.choices[0].message);

      const toolCalls = completions.choices[0].message.tool_calls;
      if (!toolCalls) {
        console.log(`Assistant: ${completions.choices[0].message.content}`);
        break;
      }

      for (const tool of toolCalls) {
        const functionName = tool.function.name;
        const functionParams = JSON.parse(tool.function.arguments);

        if (functionName === "webSearch") {
          const toolResult = await webSearch(functionParams);

          messages.push({
            role: "tool",
            tool_call_id: tool.id,
            name: functionName,
            content: toolResult,
          });
        }
      }
    }
  }
}

const webSearch = async ({ query }) => {
  console.log("Calling Web Search...");

  try {
    const response = await axios.post(
      "https://google.serper.dev/search",
      { q: query },
      {
        headers: {
          "X-API-KEY": process.env.SERPER_API_KEY,
          "Content-Type": "application/json",
        },
      }
    );

    const organic = response.data.organic || [];

    if (organic.length === 0) return "No results found";

    return organic
      .map((item) => `${item.title}\n${item.snippet}\n${item.link}`)
      .join("\n\n");

  } catch (error) {
    return "Search error: " + error.message;
  }
};

main();
