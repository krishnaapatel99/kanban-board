import { spawn } from "child_process";

process.env.VITE_SOCKET_URL = "http://localhost:5010";

// On Windows, npm/npx are .cmd files, which require shell:true to spawn
// correctly (Node's child_process.spawn throws EINVAL otherwise on
// recent Node versions). On macOS/Linux this is a no-op either way.
const useShell = process.platform === "win32";
const npmCmd = process.platform === "win32" ? "npm.cmd" : "npm";
const npxCmd = process.platform === "win32" ? "npx.cmd" : "npx";

function run(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: "inherit", env: process.env, shell: useShell });
    child.on("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${command} ${args.join(" ")} exited with ${code}`));
    });
    child.on("error", reject);
  });
}

await run(npmCmd, ["run", "build"]);

const preview = spawn(npxCmd, ["vite", "preview", "--host", "127.0.0.1", "--port", "3010"], {
  stdio: "inherit",
  env: process.env,
  shell: useShell,
});

function shutdown() {
  preview.kill();
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);

preview.on("exit", (code) => process.exit(code ?? 0));
preview.on("error", (err) => {
  console.error(err);
  process.exit(1);
});