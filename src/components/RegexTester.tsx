"use client";

import { useState, useMemo, useCallback, useRef } from "react";
import { FiSearch, FiCopy, FiCheck } from "react-icons/fi";
import { MdSearch } from "react-icons/md";

interface Props {
  locale?: string;
}

// ─── Types ────────────────────────────────────────────────────────────────────

interface MatchResult {
  fullMatch: string;
  index: number;
  length: number;
  groups: Record<string, string | undefined>;
  numberedGroups: (string | undefined)[];
}

interface Segment {
  text: string;
  isMatch: boolean;
  matchIndex: number; // -1 for non-match
}

// ─── Quick reference patterns ─────────────────────────────────────────────────

const QUICK_PATTERNS = [
  { label: "Email", pattern: "[a-zA-Z0-9._%+\\-]+@[a-zA-Z0-9.\\-]+\\.[a-zA-Z]{2,}" },
  { label: "URL", pattern: "https?://[^\\s/$.?#].[^\\s]*" },
  { label: "IPv4", pattern: "\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b" },
  { label: "Date (YYYY-MM-DD)", pattern: "\\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\\d|3[01])" },
  { label: "Phone ES", pattern: "(?:\\+34|0034)?[6789]\\d{8}" },
  { label: "Postal code ES", pattern: "\\b\\d{5}\\b" },
  { label: "Hex color", pattern: "#(?:[0-9a-fA-F]{3}){1,2}\\b" },
  { label: "Whitespace", pattern: "\\s+" },
  { label: "Word boundary", pattern: "\\b\\w+\\b" },
  { label: "Numbers", pattern: "\\d+(?:\\.\\d+)?" },
] as const;

// ─── Pure helpers ─────────────────────────────────────────────────────────────

function compileRegex(pattern: string, flags: Set<string>): RegExp | null {
  if (!pattern) return null;
  try {
    const flagStr = Array.from(flags).join("");
    // Always include 'g' for matchAll to work, even if not in flags set
    const effectiveFlags = flags.has("g") ? flagStr : flagStr + "g";
    return new RegExp(pattern, effectiveFlags);
  } catch {
    return null;
  }
}

function getInvalidMsg(pattern: string, flags: Set<string>): string {
  if (!pattern) return "";
  try {
    const flagStr = Array.from(flags).join("");
    const effectiveFlags = flags.has("g") ? flagStr : flagStr + "g";
    new RegExp(pattern, effectiveFlags);
    return "";
  } catch (e) {
    if (e instanceof Error) return e.message;
    return "Invalid regular expression";
  }
}

const MAX_MATCHES = 10000;

function findMatches(regex: RegExp, text: string): MatchResult[] {
  if (!text) return [];
  const results: MatchResult[] = [];
  try {
    // Ensure we have a global-flagged copy for matchAll
    const globalRegex = regex.flags.includes("g")
      ? regex
      : new RegExp(regex.source, regex.flags + "g");

    for (const match of text.matchAll(globalRegex)) {
      if (results.length >= MAX_MATCHES) break;
      const namedGroups: Record<string, string | undefined> = {};
      if (match.groups) {
        for (const [key, val] of Object.entries(match.groups)) {
          namedGroups[key] = val;
        }
      }
      results.push({
        fullMatch: match[0],
        index: match.index ?? 0,
        length: match[0].length,
        groups: namedGroups,
        numberedGroups: match.slice(1) as (string | undefined)[],
      });
    }
  } catch {
    // swallow runtime errors (e.g. catastrophic backtracking timeout in some engines)
  }
  return results;
}

function buildSegments(text: string, matches: MatchResult[]): Segment[] {
  if (!text || matches.length === 0) {
    return [{ text, isMatch: false, matchIndex: -1 }];
  }

  const segments: Segment[] = [];
  let cursor = 0;

  for (let i = 0; i < matches.length; i++) {
    const m = matches[i];
    // Skip zero-length matches that would cause infinite loops
    if (m.length === 0) continue;
    if (m.index > cursor) {
      segments.push({ text: text.slice(cursor, m.index), isMatch: false, matchIndex: -1 });
    }
    if (m.index >= cursor) {
      segments.push({ text: m.fullMatch, isMatch: true, matchIndex: i });
      cursor = m.index + m.length;
    }
  }

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), isMatch: false, matchIndex: -1 });
  }

  return segments;
}

function truncate(str: string, max: number): string {
  if (str.length <= max) return str;
  return str.slice(0, max) + "…";
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function RegexTester({ locale = "es" }: Props) {
  const isEs = locale === "es";

  const [pattern, setPattern] = useState("");
  const [flags, setFlags] = useState<Set<string>>(new Set(["g"]));
  const [testStr, setTestStr] = useState("");
  const [showRef, setShowRef] = useState(false);
  const [copied, setCopied] = useState(false);

  const patternRef = useRef<HTMLInputElement>(null);

  // ── Derived state ──────────────────────────────────────────────────────────

  const invalidMsg = useMemo(() => getInvalidMsg(pattern, flags), [pattern, flags]);

  const regex = useMemo<RegExp | null>(() => {
    if (invalidMsg) return null;
    return compileRegex(pattern, flags);
  }, [pattern, flags, invalidMsg]);

  const matches = useMemo<MatchResult[]>(() => {
    if (!regex || !testStr) return [];
    return findMatches(regex, testStr);
  }, [regex, testStr]);

  const segments = useMemo<Segment[]>(() => {
    if (!regex || !testStr) return [{ text: testStr, isMatch: false, matchIndex: -1 }];
    return buildSegments(testStr, matches);
  }, [regex, testStr, matches]);

  const isTruncated = testStr.length >= 50000;

  // ── Callbacks ──────────────────────────────────────────────────────────────

  const toggleFlag = useCallback((flag: string) => {
    setFlags((prev) => {
      const next = new Set(prev);
      if (next.has(flag)) {
        next.delete(flag);
      } else {
        next.add(flag);
      }
      return next;
    });
  }, []);

  const handleTestStrChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setTestStr(e.target.value.slice(0, 50000));
  }, []);

  const handlePatternChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setPattern(e.target.value);
  }, []);

  const fillPattern = useCallback((p: string) => {
    setPattern(p);
    patternRef.current?.focus();
  }, []);

  const copyExpression = useCallback(async () => {
    const expr = `/${pattern}/${Array.from(flags).join("")}`;
    try {
      await navigator.clipboard.writeText(expr);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  }, [pattern, flags]);

  // ── Flag definitions ───────────────────────────────────────────────────────

  const FLAG_DEFS = [
    { flag: "g", title: isEs ? "Global — encuentra todas las coincidencias" : "Global — find all matches" },
    { flag: "i", title: isEs ? "Insensible a mayúsculas" : "Case insensitive" },
    { flag: "m", title: isEs ? "Multilínea — ^ y $ coinciden con cada línea" : "Multiline — ^ and $ match each line" },
    { flag: "s", title: isEs ? "DotAll — el punto coincide con saltos de línea" : "DotAll — dot matches newlines" },
    { flag: "u", title: isEs ? "Unicode — activa puntos de código Unicode" : "Unicode — enable Unicode code points" },
  ] as const;

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="w-full max-w-4xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <MdSearch className="text-primary text-2xl" />
          <h2 className="text-xl font-bold text-white">
            {isEs ? "Regex Tester" : "Regex Tester"}
          </h2>
          {matches.length > 0 && (
            <span className="ml-1 px-2 py-0.5 rounded-full bg-primary/20 text-primary text-xs font-semibold">
              {matches.length >= MAX_MATCHES
                ? `${MAX_MATCHES}+`
                : matches.length}{" "}
              {isEs ? "coincidencias" : "matches"}
            </span>
          )}
        </div>
        <button
          onClick={() => setShowRef((v) => !v)}
          className="text-xs px-3 py-1.5 rounded-md border border-border/30 text-white/70 hover:text-white hover:border-border/60 transition-colors"
        >
          {showRef
            ? isEs ? "Ocultar referencia" : "Hide reference"
            : isEs ? "Referencia rápida" : "Quick reference"}
        </button>
      </div>

      {/* Quick reference panel */}
      {showRef && (
        <div className="bg-surface/40 border border-border/20 rounded-xl p-4 space-y-2">
          <p className="text-xs font-semibold text-white/60 uppercase tracking-wide mb-3">
            {isEs ? "Patrones comunes (clic para usar)" : "Common patterns (click to use)"}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {QUICK_PATTERNS.map(({ label, pattern: p }) => (
              <button
                key={label}
                onClick={() => fillPattern(p)}
                className="flex flex-col items-start px-3 py-2 rounded-lg bg-white/5 hover:bg-primary/10 border border-border/10 hover:border-primary/30 transition-colors text-left gap-0.5"
              >
                <span className="text-xs font-semibold text-primary">{label}</span>
                <span className="text-xs font-mono text-white/60 break-all">{p}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Pattern input */}
      <div className="bg-surface/40 border border-border/20 rounded-xl p-4 space-y-3">
        <label className="block text-sm font-semibold text-white/80">
          {isEs ? "Expresión regular" : "Regular expression"}
        </label>
        <div className="flex items-center gap-2">
          <span className="text-white/40 font-mono text-lg select-none">/</span>
          <input
            ref={patternRef}
            type="text"
            value={pattern}
            onChange={handlePatternChange}
            placeholder={isEs ? "Escribe tu patrón…" : "Enter your pattern…"}
            spellCheck={false}
            className={[
              "flex-1 bg-white/5 border rounded-lg px-3 py-2 font-mono text-sm text-white",
              "placeholder:text-white/30 focus:outline-none focus:ring-2 transition-colors",
              invalidMsg && pattern
                ? "border-red-500/60 focus:ring-red-500/30"
                : "border-border/20 focus:ring-primary/30",
            ].join(" ")}
          />
          <span className="text-white/40 font-mono text-lg select-none">/</span>
          <span className="text-white/60 font-mono text-sm select-none">
            {Array.from(flags).join("")}
          </span>
          <button
            onClick={copyExpression}
            disabled={!pattern}
            title={isEs ? "Copiar expresión" : "Copy expression"}
            className="p-2 rounded-lg border border-border/20 text-white/60 hover:text-white hover:border-border/50 disabled:opacity-30 transition-colors"
          >
            {copied ? <FiCheck className="text-green-400" /> : <FiCopy />}
          </button>
        </div>

        {/* Flag toggles */}
        <div className="flex flex-wrap gap-2">
          {FLAG_DEFS.map(({ flag, title }) => (
            <button
              key={flag}
              onClick={() => toggleFlag(flag)}
              title={title}
              className={[
                "px-3 py-1 rounded-md font-mono text-sm border transition-colors select-none",
                flags.has(flag)
                  ? "bg-primary/20 border-primary/50 text-primary font-bold"
                  : "bg-white/5 border-border/20 text-white/50 hover:text-white/80 hover:border-border/40",
              ].join(" ")}
            >
              {flag}
            </button>
          ))}
        </div>

        {/* Error message */}
        {invalidMsg && pattern && (
          <p className="text-xs text-red-400 font-mono break-all">{invalidMsg}</p>
        )}
      </div>

      {/* Test string */}
      <div className="bg-surface/40 border border-border/20 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-sm font-semibold text-white/80">
            {isEs ? "Texto de prueba" : "Test string"}
          </label>
          <span className={`text-xs ${isTruncated ? "text-amber-400" : "text-white/40"}`}>
            {testStr.length.toLocaleString()} / 50{"\u202F"}000
          </span>
        </div>
        <textarea
          value={testStr}
          onChange={handleTestStrChange}
          placeholder={isEs ? "Pega o escribe el texto a analizar…" : "Paste or type text to test…"}
          rows={5}
          spellCheck={false}
          className="w-full bg-white/5 border border-border/20 rounded-lg px-3 py-2 font-mono text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-primary/30 resize-y transition-colors"
        />
        {isTruncated && (
          <p className="text-xs text-amber-400">
            {isEs
              ? "Se ha alcanzado el límite de 50 000 caracteres. El texto ha sido truncado."
              : "50 000 character limit reached. Text has been truncated."}
          </p>
        )}
      </div>

      {/* Highlighted result */}
      {testStr && (
        <div className="bg-surface/40 border border-border/20 rounded-xl p-4 space-y-2">
          <p className="text-sm font-semibold text-white/80">
            {isEs ? "Resultado resaltado" : "Highlighted result"}
          </p>
          <div className="bg-black/30 rounded-lg px-3 py-3 font-mono text-sm text-white/80 whitespace-pre-wrap break-all leading-relaxed max-h-64 overflow-y-auto">
            {segments.map((seg, i) =>
              seg.isMatch ? (
                <mark
                  key={i}
                  className="bg-amber-400/40 text-amber-100 rounded px-0.5"
                  title={`Match #${seg.matchIndex + 1} @ ${matches[seg.matchIndex]?.index}`}
                >
                  {seg.text}
                </mark>
              ) : (
                <span key={i}>{seg.text}</span>
              )
            )}
          </div>
        </div>
      )}

      {/* Match list */}
      {matches.length > 0 && (
        <div className="bg-surface/40 border border-border/20 rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-2">
            <FiSearch className="text-primary" />
            <p className="text-sm font-semibold text-white/80">
              {isEs ? "Lista de coincidencias" : "Match list"}
              {matches.length >= MAX_MATCHES && (
                <span className="ml-2 text-xs text-amber-400">
                  {isEs ? `(limitado a ${MAX_MATCHES.toLocaleString()})` : `(capped at ${MAX_MATCHES.toLocaleString()})`}
                </span>
              )}
            </p>
          </div>
          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {matches.map((m, i) => {
              const hasNamedGroups = Object.keys(m.groups).length > 0;
              const hasNumberedGroups = m.numberedGroups.length > 0;
              return (
                <div
                  key={i}
                  className="bg-white/5 border border-border/10 rounded-lg px-3 py-2 space-y-1"
                >
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <span className="font-mono text-sm text-amber-300 break-all">
                      {truncate(m.fullMatch, 60)}
                    </span>
                    <div className="flex gap-3 text-xs text-white/40 shrink-0">
                      <span>
                        <span className="text-white/60">{isEs ? "pos" : "pos"}</span>{" "}
                        {m.index}
                      </span>
                      <span>
                        <span className="text-white/60">{isEs ? "long" : "len"}</span>{" "}
                        {m.length}
                      </span>
                    </div>
                  </div>
                  {hasNumberedGroups && (
                    <div className="flex flex-wrap gap-2 pt-0.5">
                      {m.numberedGroups.map((g, gi) => (
                        <span key={gi} className="text-xs px-2 py-0.5 rounded bg-primary/10 text-primary/80 font-mono">
                          <span className="text-white/40">${gi + 1}:</span>{" "}
                          {g !== undefined ? truncate(g, 40) : <em className="text-white/30">undefined</em>}
                        </span>
                      ))}
                    </div>
                  )}
                  {hasNamedGroups && (
                    <div className="flex flex-wrap gap-2 pt-0.5">
                      {Object.entries(m.groups).map(([name, val]) => (
                        <span key={name} className="text-xs px-2 py-0.5 rounded bg-green-500/10 text-green-400/80 font-mono">
                          <span className="text-white/40">{name}:</span>{" "}
                          {val !== undefined ? truncate(val, 40) : <em className="text-white/30">undefined</em>}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Empty state */}
      {pattern && !invalidMsg && testStr && matches.length === 0 && (
        <div className="text-center py-8 text-white/40">
          <FiSearch className="mx-auto text-3xl mb-2 opacity-50" />
          <p className="text-sm">
            {isEs ? "Sin coincidencias" : "No matches found"}
          </p>
        </div>
      )}
    </div>
  );
}
