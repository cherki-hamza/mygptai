import express from "express";
import cors from "cors";
import { Queue, QueueEvents } from "bullmq";
import path from "path";

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const connection = { host: process.env.REDIS_HOST };

const queue = new Queue("ai-queue", { connection });
const queueEvents = new QueueEvents("ai-queue", { connection });

// Simple in-memory result store (MVP)
const results = new Map();

/* RECEIVE PROMPT */
app.post("/generate", async (req, res) => {
  const job = await queue.add("chat", {
    prompt: req.body.prompt
  });

  res.json({ jobId: job.id });
});

/* JOB STATUS */
app.get("/status/:id", async (req, res) => {
  const jobId = req.params.id;

  if (results.has(jobId)) {
    return res.json({
      status: "completed",
      result: results.get(jobId)
    });
  }

  res.json({ status: "processing" });
});

/* LISTEN FOR COMPLETED JOBS */
queueEvents.on("completed", ({ jobId, returnvalue }) => {
  results.set(jobId, returnvalue);
});

app.listen(3000, () => {
  console.log("API + UI running on port 3000");
});

