import readline from "node:readline/promises";
import Groq from "groq-sdk";
import { tavily } from "@tavily/core";
import dotenv from "dotenv";
dotenv.config();

const tvly = tavily({apiKey: process.env.TAVILY_API_KEY});
const groq = new Groq({apiKey: process.env.GROQ_API_KEY});

async function main() {

    const rl = readline.createInterface({input : process.stdin , output: process.stdout});

  const messages = [
    {
      role: "system",
      content: `You are a Smart Personal assistant who answer the Asked Questions. 
      You have Access to following tools:
      1.webSearch({query} : {query:string})`,
    },
    // {
    //   role: "user",
    //   content: "Current Weather in Nellore ?",
    // },
  ];

  while (true) {

    const question = await rl.question('You : ')

    // bye
    if(question === "bye"){
        break;
    }

    messages.push({
        role : "user",
        content : question,
    }) 

    while (true) {
      const completions = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        temperature: 0,
        messages,
        tools: [
          {
            type: "function",
            function: {
              name: "webSearch",
              description:
                "Search the latest information and realtime data on the internet",
              parameters: {
                type: "object",
                properties: {
                  query: {
                    type: "string",
                    description: "The Search Query to perform search on.",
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
        // console.log("tool :" , tool)
        const functionName = tool.function.name;
        const functionParams = tool.function.arguments;

        if (functionName === "webSearch") {
          const toolResult = await webSearch(JSON.parse(functionParams));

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

main();

const webSearch = async ({ query }) => {
  console.log("Calling Web Search....");

  const response = await tvly.search(query);

  const finalResult = response.results
    .map((result) => result.content)
    .join("\n\n");

  return finalResult;
};