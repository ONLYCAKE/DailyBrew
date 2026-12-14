import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { NextRequest, NextResponse } from "next/server";

const MAX_MESSAGE_LENGTH = 1000;
const PYTHON_TIMEOUT_MS = 30000;

function resolvePythonExecutable(repoRoot: string): string {
  const configured = process.env.PYTHON_EXECUTABLE?.trim();
  if (configured) return configured;

  const winVenv = path.join(repoRoot, ".venv", "Scripts", "python.exe");
  if (fs.existsSync(winVenv)) return winVenv;

  return "python";
}

function runBrewBuddyPython(message: string): Promise<Record<string, unknown>> {
  const repoRoot = path.resolve(process.cwd(), "..");
  const pythonExe = resolvePythonExecutable(repoRoot);

  return new Promise((resolve, reject) => {
    const child = spawn(pythonExe, ["chat.py"], {
      cwd: repoRoot,
      stdio: ["pipe", "pipe", "pipe"],
      env: {
        ...process.env,
        PYTHONIOENCODING: "utf-8",
        PYTHONUTF8: "1",
      },
    });

    let stdout = "";
    let stderr = "";
    let settled = false;

    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        child.kill();
        reject(new Error("Brew Buddy timed out."));
      }
    }, PYTHON_TIMEOUT_MS);

    child.stdout.on("data", (chunk: Buffer) => {
      stdout += chunk.toString("utf-8");
    });

    child.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString("utf-8");
    });

    child.on("error", (err) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        reject(new Error(`Failed to start Python: ${err.message}`));
      }
    });

    child.on("close", (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);

      if (code !== 0) {
        reject(new Error(stderr.trim() || `Python exited with code ${code}`));
        return;
      }

      try {
        const parsed = JSON.parse(stdout) as Record<string, unknown>;
        if (typeof parsed.answer !== "string") {
          reject(new Error("Invalid response format from Brew Buddy."));
          return;
        }
        resolve(parsed);
      } catch {
        reject(new Error("Malformed JSON output from Brew Buddy."));
      }
    });

    child.stdin.write(JSON.stringify({ message }));
    child.stdin.end();
  });
}

export async function POST(request: NextRequest) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const message =
      body && typeof body === "object" && "message" in body
        ? (body as { message?: unknown }).message
        : undefined;

    if (typeof message !== "string" || !message.trim()) {
      return NextResponse.json(
        { error: "Message is required and cannot be empty." },
        { status: 400 }
      );
    }

    if (message.trim().length > MAX_MESSAGE_LENGTH) {
      return NextResponse.json(
        { error: `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.` },
        { status: 400 }
      );
    }

    const result = await runBrewBuddyPython(message.trim());
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Brew Buddy is temporarily unavailable. Please try again." },
      { status: 500 }
    );
  }
}
