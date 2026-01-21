import { Worker } from "bullmq";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const worker = new Worker(
  "ai-queue",
  async job => {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: job.data.prompt }]
    });

    const answer = completion.choices[0].message.content;
    console.log("AI RESULT:", answer);

    return answer; // 🔥 THIS IS THE KEY
  },
  { connection: { host: process.env.REDIS_HOST } }
);

console.log("Worker started");

