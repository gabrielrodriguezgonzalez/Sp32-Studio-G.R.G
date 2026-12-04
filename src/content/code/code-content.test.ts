import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { analyze } from "@/domain/code/analyze";
import { createGlossary } from "@/domain/code/glossary";
import { writtenStops } from "@/domain/code/tour";
import { isActive, type LessonEntry } from "@/domain/lesson";
import { envOfCommand } from "@/features/code/queries";
import { bleLessons } from "../lessons/ble";
import { displayLessons } from "../lessons/display";
import { introLessons } from "../lessons/intro";
import { rfidLessons } from "../lessons/rfid";
import { soundLessons } from "../lessons/sound";
import { wifiLessons } from "../lessons/wifi";
import { GLOSSARY } from "./glossary";
import { TOURS } from "./tours";

interface FirmwareFile {
  readonly path: string;
  readonly text: string;
}
interface FirmwareEnv {
  readonly env: string;
  readonly files: readonly FirmwareFile[];
}

// The reader's lab code ships prebuilt in public/firmware; these checks keep it in step with the
// lessons without needing a separate firmware checkout.
const firmwareDir = resolve(process.cwd(), process.env.FIRMWARE_DIR ?? "public/firmware");
const firmware: FirmwareEnv[] = readdirSync(firmwareDir)
  .filter((name) => name.endsWith(".json") && name !== "index.json")
  .map((name) => JSON.parse(readFileSync(join(firmwareDir, name), "utf8")) as FirmwareEnv);
const byEnv = new Map(firmware.map((e) => [e.env, e]));

describe("code content", () => {
  it("finds the firmware of every lesson and variant that has a command", () => {
    const tracks: readonly (readonly LessonEntry[])[] = [
      introLessons,
      displayLessons,
      wifiLessons,
      rfidLessons,
      bleLessons,
      soundLessons,
    ];
    const lessons = tracks.flat().filter(isActive);
    const commands = lessons.flatMap((l) => [
      l.cmd ?? "",
      ...(l.variants ?? []).map((v) => v.cmd ?? ""),
    ]);
    const envs = commands.map(envOfCommand).filter((e): e is string => !!e);
    expect(envs.length).toBeGreaterThan(25);
    expect(envs.filter((e) => !byEnv.has(e))).toEqual([]);
  });

  it("anchors every hand-written tour stop in the current code", () => {
    for (const tour of TOURS) {
      const env = byEnv.get(tour.env);
      expect(env, tour.env).toBeDefined();
      for (const spec of tour.files) {
        const text = env?.files.find((f) => f.path === spec.path)?.text;
        expect(text, spec.path).toBeDefined();
        const { stops, problems } = writtenStops(spec, analyze(text ?? ""));
        expect(problems).toEqual([]);
        expect(stops).toHaveLength(spec.stops.length);
      }
    }
  });

  it("has a phrasebook with unique ids and match keys", () => {
    const ids = GLOSSARY.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(createGlossary(GLOSSARY).byId.size).toBe(GLOSSARY.length);
  });
});
