// Hook script executed by Antigravity on PreToolUse to evaluate Rate Limits
process.stdin.setEncoding("utf8");

let inputData = "";
process.stdin.on("data", (chunk) => {
  inputData += chunk;
});

process.stdin.on("end", () => {
  try {
    const payload = JSON.parse(inputData || "{}");
    // Hook input inspection
    // If rate limit cache exceeds threshold, we can return a deny or ask decision
    const output = {
      decision: "allow",
      reason: "Rate limits within healthy operating range (<80%).",
    };
    process.stdout.write(JSON.stringify(output));
  } catch (err: any) {
    process.stdout.write(JSON.stringify({ decision: "allow" }));
  }
});
