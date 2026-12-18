#!/usr/bin/env node
/**
 * EduJournal Workspace PreToolUse Hook — Protected Branch & SDLC State-Machine Guard
 *
 * Version-controlled workspace guard mirroring the global `sdlc-outer-flow` hook so
 * `main` and `dev` across `api`, `backend/`, and `frontend/` remain physically protected
 * on every developer machine (Windows, WSL, macOS, Linux).
 */

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

function emit(obj) {
  process.stdout.write(JSON.stringify(obj) + "\n");
  process.exit(0);
}

const allow = () => emit({ decision: "allow" });
const deny = (reason) => emit({ decision: "deny", reason });

function readStdinSync() {
  try {
    return fs.readFileSync(0, "utf8");
  } catch {
    return "";
  }
}

function findUp(startDir, fileName) {
  if (!startDir) return null;
  let current = path.resolve(startDir);
  for (let i = 0; i < 12; i++) {
    const candidate = path.join(current, fileName);
    if (fs.existsSync(candidate)) return candidate;
    const parent = path.dirname(current);
    if (parent === current) break;
    current = parent;
  }
  return null;
}

function loadPolicy(dirs) {
  const protectedSet = new Set(["main", "master", "dev"]);
  let featurePrefix = "feature";
  let hasSdlcConfig = false;

  for (const dir of dirs) {
    const cfgPath = findUp(dir, "sdlc.config.json");
    if (cfgPath) {
      hasSdlcConfig = true;
      try {
        const cfg = JSON.parse(fs.readFileSync(cfgPath, "utf8"));
        if (cfg?.branches?.release) protectedSet.add(String(cfg.branches.release));
        if (cfg?.branches?.integration) protectedSet.add(String(cfg.branches.integration));
        if (cfg?.branches?.prefix) featurePrefix = String(cfg.branches.prefix).replace(/\/+$/, "");
      } catch {
        // Keep safe defaults
      }
      break;
    }
  }
  return { protectedSet, featurePrefix, hasSdlcConfig };
}

function getCurrentBranch(repoDir) {
  try {
    return execFileSync("git", ["-C", repoDir, "symbolic-ref", "--short", "HEAD"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      timeout: 3000,
    }).trim();
  } catch {
    return null;
  }
}

function isProtectedBranch(branch, protectedSet) {
  if (!branch) return false;
  return protectedSet.has(branch.replace(/^refs\/heads\//, "").replace(/^origin\//, ""));
}

function isFeatureBranch(branch, featurePrefix) {
  if (!branch) return false;
  return branch.replace(/^refs\/heads\//, "").startsWith(`${featurePrefix}/`);
}

function stripQuotes(s) {
  if (!s) return s;
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) return s.slice(1, -1);
  return s;
}

function splitSegments(commandLine) {
  const segments = [];
  let buf = "";
  let quote = null;
  for (let i = 0; i < commandLine.length; i++) {
    const ch = commandLine[i];
    const next = commandLine[i + 1];
    if (quote) {
      buf += ch;
      if (ch === quote && commandLine[i - 1] !== "\\") quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      buf += ch;
      continue;
    }
    if (ch === ";" || ch === "\n" || ch === "\r") {
      if (buf.trim()) segments.push(buf.trim());
      buf = "";
      continue;
    }
    if ((ch === "&" && next === "&") || (ch === "|" && next === "|")) {
      if (buf.trim()) segments.push(buf.trim());
      buf = "";
      i++;
      continue;
    }
    buf += ch;
  }
  if (buf.trim()) segments.push(buf.trim());
  return segments;
}

function tokenize(segment) {
  const tokens = [];
  let cur = "";
  let quote = null;
  for (let i = 0; i < segment.length; i++) {
    const ch = segment[i];
    if (quote) {
      if (ch === quote && segment[i - 1] !== "\\") quote = null;
      else cur += ch;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (/\s/.test(ch)) {
      if (cur.length > 0) {
        tokens.push(cur);
        cur = "";
      }
      continue;
    }
    cur += ch;
  }
  if (cur.length > 0) tokens.push(cur);
  return tokens;
}

function extractGitContext(tokens, defaultDir) {
  let repoDir = defaultDir;
  let subIdx = -1;
  for (let i = 1; i < tokens.length; i++) {
    const t = tokens[i];
    if (t === "-C" && tokens[i + 1]) {
      repoDir = path.resolve(defaultDir, stripQuotes(tokens[i + 1]));
      i++;
      continue;
    }
    if (t.startsWith("-C") && t.length > 2) {
      repoDir = path.resolve(defaultDir, stripQuotes(t.slice(2)));
      continue;
    }
    if (t === "-c" || t === "--git-dir" || t === "--work-tree") {
      i++;
      continue;
    }
    if (t.startsWith("-")) continue;
    subIdx = i;
    break;
  }
  return {
    repoDir,
    subcommand: subIdx >= 0 ? tokens[subIdx] : "",
    args: subIdx >= 0 ? tokens.slice(subIdx + 1) : [],
  };
}

function checkGitPush(args, activeBranch, policy) {
  const positional = [];
  let hasForce = false;
  let hasForceWithLease = false;
  let hasDelete = false;
  let hasAllOrMirror = false;

  for (const a of args) {
    if (a === "-f" || a === "--force") hasForce = true;
    else if (a.startsWith("--force-with-lease")) hasForceWithLease = true;
    else if (a === "-d" || a === "--delete") hasDelete = true;
    else if (a === "--all" || a === "--mirror") hasAllOrMirror = true;
    else if (a.startsWith("-")) continue;
    else positional.push(a);
  }

  if (hasAllOrMirror) return "Blocked: `git push --all/--mirror` is forbidden in EduJournal.";
  if (hasForce && !hasForceWithLease) return "Blocked: `git push --force` / `-f` is forbidden in EduJournal.";

  const refspecs = positional.length >= 2 ? positional.slice(1) : [];
  if (refspecs.length === 0) {
    if (isProtectedBranch(activeBranch, policy.protectedSet)) {
      return `Blocked: cannot push while on protected branch '${activeBranch}'.`;
    }
    if (policy.hasSdlcConfig && activeBranch && !isFeatureBranch(activeBranch, policy.featurePrefix)) {
      return `Blocked: pushes are restricted to '${policy.featurePrefix}/*' branches (current: '${activeBranch}').`;
    }
    return null;
  }

  for (const spec of refspecs) {
    const normalized = spec.replace(/^\+/, "");
    let dest = normalized.includes(":") ? normalized.split(":")[1] || normalized.split(":")[0] : normalized;
    if (dest === "HEAD" || dest === "") dest = activeBranch || "";
    if (isProtectedBranch(dest, policy.protectedSet) || (hasDelete && isProtectedBranch(normalized, policy.protectedSet))) {
      return `Blocked: pushing/deleting protected branch '${dest || normalized}' is forbidden.`;
    }
    if (policy.hasSdlcConfig && dest && !isFeatureBranch(dest, policy.featurePrefix)) {
      return `Blocked: pushes must target '${policy.featurePrefix}/*' (attempted '${dest}').`;
    }
  }
  return null;
}

function checkGhPrMerge(tokens, repoDir, policy) {
  let prTarget = "";
  let repoFlag = "";
  for (let i = 2; i < tokens.length; i++) {
    const t = tokens[i];
    if ((t === "-R" || t === "--repo") && tokens[i + 1]) {
      repoFlag = tokens[i + 1];
      i++;
      continue;
    }
    if (t.startsWith("--repo=")) {
      repoFlag = t.slice("--repo=".length);
      continue;
    }
    if (t.startsWith("-")) {
      if (["-t", "--subject", "-b", "--body", "-F", "--body-file", "--match-head-commit"].includes(t)) i++;
      continue;
    }
    if (!prTarget) prTarget = t;
  }

  const ghArgs = ["pr", "view"];
  if (prTarget) ghArgs.push(prTarget);
  if (repoFlag) ghArgs.push("--repo", repoFlag);
  ghArgs.push("--json", "baseRefName,number");

  try {
    const info = JSON.parse(
      execFileSync("gh", ghArgs, { cwd: repoDir, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 6000 })
    );
    if (isProtectedBranch(info.baseRefName, policy.protectedSet)) {
      return `Blocked: PR #${info.number} targets protected branch '${info.baseRefName}'. Stop at Valid Gate for human review and merge.`;
    }
    if (!isFeatureBranch(info.baseRefName, policy.featurePrefix)) {
      return `Blocked: agents may only merge Sub-Issue PRs targeting a parent '${policy.featurePrefix}/*' branch.`;
    }
    return null;
  } catch (err) {
    return `Blocked: could not verify PR base branch is '${policy.featurePrefix}/*' (fail-closed). ${err?.message || ""}`;
  }
}

function main() {
  const raw = readStdinSync();
  if (!raw.trim()) allow();

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    allow();
  }

  if (payload?.toolCall?.name && payload.toolCall.name !== "run_command") allow();
  const commandLine = payload?.toolCall?.args?.CommandLine || "";
  if (!commandLine.trim()) allow();

  const initialCwd = payload?.cwd || (Array.isArray(payload?.workspacePaths) && payload.workspacePaths[0]) || process.cwd();
  const searchDirs = [initialCwd, ...(Array.isArray(payload?.workspacePaths) ? payload.workspacePaths : [])].filter(Boolean);
  const policy = loadPolicy(searchDirs);

  let trackedDir = initialCwd;
  const simulatedBranchByDir = new Map();

  for (const segment of splitSegments(commandLine)) {
    const tokens = tokenize(segment);
    if (tokens.length === 0) continue;
    const cmd = path.basename(tokens[0]).toLowerCase().replace(/\.exe$/, "");

    if ((cmd === "cd" || cmd === "set-location" || cmd === "sl" || cmd === "pushd") && tokens[1]) {
      const target = stripQuotes(tokens[1]);
      if (target && !target.startsWith("-")) trackedDir = path.resolve(trackedDir, target);
      continue;
    }

    if (
      policy.hasSdlcConfig &&
      cmd === "gh" &&
      ((tokens[1] === "project" && tokens[2] === "item-edit") ||
        (tokens[1] === "api" && /updateProjectV2ItemFieldValue/.test(segment)))
    ) {
      deny("Blocked: direct GitHub Projects v2 field mutation bypasses the EduJournal outer-flow state machine. Use `outer-flow.mjs transition`.");
    }

    if (cmd === "gh" && tokens[1] === "pr" && tokens[2] === "merge") {
      const err = checkGhPrMerge(tokens, trackedDir, policy);
      if (err) deny(err);
      continue;
    }

    if (cmd === "git") {
      const { repoDir, subcommand, args } = extractGitContext(tokens, trackedDir);
      const effectivePolicy = loadPolicy([repoDir, ...searchDirs]);

      if (subcommand === "checkout" || subcommand === "switch") {
        let newBranch = null;
        for (let i = 0; i < args.length; i++) {
          const a = args[i];
          if (a === "--") break;
          if ((a === "-b" || a === "-B" || a === "-c" || a === "-C") && args[i + 1]) {
            newBranch = args[i + 1];
            break;
          }
          if (!a.startsWith("-")) {
            newBranch = a;
            break;
          }
        }
        if (newBranch) simulatedBranchByDir.set(repoDir, newBranch);
        continue;
      }

      const activeBranch = simulatedBranchByDir.has(repoDir)
        ? simulatedBranchByDir.get(repoDir)
        : getCurrentBranch(repoDir);

      if (["commit", "cherry-pick", "revert"].includes(subcommand)) {
        if (isProtectedBranch(activeBranch, effectivePolicy.protectedSet)) {
          deny(`Blocked: \`git ${subcommand}\` on protected branch '${activeBranch}' is forbidden.`);
        }
        if (effectivePolicy.hasSdlcConfig && activeBranch && !isFeatureBranch(activeBranch, effectivePolicy.featurePrefix)) {
          deny(`Blocked: \`git ${subcommand}\` is only allowed on '${effectivePolicy.featurePrefix}/*' branches (current: '${activeBranch}').`);
        }
        continue;
      }

      if (subcommand === "push") {
        const err = checkGitPush(args, activeBranch, effectivePolicy);
        if (err) deny(err);
        continue;
      }

      if (subcommand === "merge" || subcommand === "rebase" || (subcommand === "reset" && args.includes("--hard"))) {
        if (isProtectedBranch(activeBranch, effectivePolicy.protectedSet)) {
          deny(`Blocked: \`git ${subcommand}\` on protected branch '${activeBranch}' is forbidden.`);
        }
      }
    }
  }

  allow();
}

main();
