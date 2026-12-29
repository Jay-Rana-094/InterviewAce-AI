import fs from "fs";
import path from "path";
import { exec } from "child_process";
import { promisify } from "util";
import { randomUUID } from "crypto";

const execute = promisify(exec);

const TEMP_DIR = path.join(process.cwd(), "src", "temp");

export const executeCPP = async (code) => {
  const id = randomUUID();

  const cppPath = path.join(
    TEMP_DIR,
    `${id}.cpp`
  );

  const exePath = path.join(
    TEMP_DIR,
    `${id}.exe`
  );

  fs.writeFileSync(cppPath, code);

  await execute(
    `g++ "${cppPath}" -o "${exePath}"`
  );

  const { stdout, stderr } =
    await execute(`"${exePath}"`);

  fs.unlinkSync(cppPath);

  fs.unlinkSync(exePath);

  return stdout || stderr;
};

export const executePython = async (
  code
) => {
  const id = randomUUID();

  const filePath = path.join(
    TEMP_DIR,
    `${id}.py`
  );

  fs.writeFileSync(filePath, code);

  const { stdout, stderr } =
    await execute(
      `python "${filePath}"`
    );

  fs.unlinkSync(filePath);

  return stdout || stderr;
};

export const executeJS = async (
  code
) => {
  const id = randomUUID();

  const filePath = path.join(
    TEMP_DIR,
    `${id}.js`
  );

  fs.writeFileSync(filePath, code);

  const { stdout, stderr } =
    await execute(
      `node "${filePath}"`
    );

  fs.unlinkSync(filePath);

  return stdout || stderr;
};