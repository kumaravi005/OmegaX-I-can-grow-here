const { app } = require("./app");
const { env } = require("./config/env");

app.listen(env.port, () => {
  console.log(`OmegaX backend running on port ${env.port}`);
});
