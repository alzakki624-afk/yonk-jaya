import "dotenv/config";
import { db } from "../src/lib/db";
import { processModelJob } from "../src/lib/model-worker";
if (!process.env.MODEL_EXECUTABLE)
  throw new Error(
    "Configure MODEL_EXECUTABLE before starting the model worker.",
  );
let stopping = false;
process.on("SIGINT", () => {
  stopping = true;
});
process.on("SIGTERM", () => {
  stopping = true;
});
try {
  do {
    const processed = await processModelJob();
    if (process.argv.includes("--once")) break;
    if (!processed) await new Promise((resolve) => setTimeout(resolve, 2000));
  } while (!stopping);
} finally {
  await db.$disconnect();
}
