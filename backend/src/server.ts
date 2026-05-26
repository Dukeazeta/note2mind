import "./config/runtime";
import { app } from "./app";
import { env } from "./config/env";
import { logger } from "./config/logger";

app.listen(env.PORT, () => {
  logger.info({ port: env.PORT }, "Note2Mind API server started");
});
