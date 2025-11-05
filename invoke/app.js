import Groq from "groq-sdk";
import dotenv from "dotenv";

dotenv.config();

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY});

async function main() {
  const completion = await groq.chat.completions.create({
    temperature : 1,
    // top_p: 0.2,
    // stop :'ga', 
    // max_completion_tokens: '1000', // to limit Tokens in models response (pricing will be Supported)
    // frequency_penalty : ""
    // presence_penalty : ""
    response_format:{'type' : 'json_object'},

    model: "llama-3.3-70b-versatile",
    messages: [
      {
        role: "system",
        content:`You are a interview grader assistant. Your Task to generate candidate evaluation Score.
        Output must be Following JSON Structure :
        {
            "Confidence" : number(1-10 Scale),
            "accuracy" : number(1-10 Scale),
            "pass" :  boolean(true or false),
        }

        The Response must : 
            1. Include All Fields shown Above
            2. Use Only The Exact Field names Shown
            3. Follow The Exact data types specified
            4. Contain Only the JSON object and nothing else
        `
      },
      {
        role: "user",
        content: `
            Q : What Does === does in Javascript?
            A: It checks strict equaltiy-both value and type must match.

            Q: What is the difference between var, let, and const in JavaScript?
            A: var has function scope, let and const have block scope. const cannot be reassigned.

            Q: What is hoisting in JavaScript?
            A: Hoisting means moving variable and function declarations to the top of the scope before code execution.

            Q: Explain event delegation in JavaScript.
            A: It means using events to delegate tasks between functions.
         `,
      },
    ],
  });

  console.log(completion.choices[0].message.content);
}

main();
