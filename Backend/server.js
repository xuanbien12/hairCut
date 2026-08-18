const app = require("./src/app");
const connectDB = require("./src/config/db");
const env = require("./src/config/env");

async function start() {
  try {
    await connectDB();
    app.listen(env.port, () => {
      console.log(`[Server] Đang chạy tại http://localhost:${env.port}`);
    });
  } catch (err) {
    console.error("[Server] Không thể khởi động:", err.message);
    process.exit(1);
  }
}

start();
