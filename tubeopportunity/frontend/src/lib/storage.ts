import { AnalyzeChannelResponse, SavedAnalysis } from "../types";

const STORAGE_KEY = "tubeopportunity:recent-analyses";
const MAX_SAVED = 5;

function readAll(): SavedAnalysis[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as SavedAnalysis[];
  } catch {
    return [];
  }
}

function writeAll(analyses: SavedAnalysis[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(analyses));
  } catch {
    // localStorage may be unavailable (private browsing, storage full) -
    // fail silently since this is a non-critical convenience feature.
  }
}

export function getRecentAnalyses(): SavedAnalysis[] {
  return readAll().sort(
    (a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime()
  );
}

export function saveAnalysis(
  channelInput: string,
  videoLimit: 25 | 50,
  result: AnalyzeChannelResponse
): void {
  const existing = readAll().filter((a) => a.result.channel.id !== result.channel.id);

  const entry: SavedAnalysis = {
    id: `${result.channel.id}-${Date.now()}`,
    savedAt: new Date().toISOString(),
    channelInput,
    videoLimit,
    result,
  };

  const updated = [entry, ...existing].slice(0, MAX_SAVED);
  writeAll(updated);
}

export function deleteAnalysis(id: string): void {
  const updated = readAll().filter((a) => a.id !== id);
  writeAll(updated);
}

export function clearAllAnalyses(): void {
  writeAll([]);
}

export function getAnalysisById(id: string): SavedAnalysis | undefined {
  return readAll().find((a) => a.id === id);
}
