export function normalizeAssistantText(text: string): string {
  const lines = text.split(/\r?\n/);
  const normalizedLines: string[] = [];

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();

    if (line.trim() === ':') {
      continue;
    }

    const headingMatch = line.match(/^(#{2,6})\s*(.+?):\s*$/);
    if (headingMatch) {
      normalizedLines.push(`${headingMatch[1]} ${headingMatch[2].trim()}`);
      continue;
    }

    if (line.trimStart().startsWith('-')) {
      const parts = line
        .trimStart()
        .split(/-\s+/)
        .filter(Boolean)
        .map((part) => `- ${part.trim()}`);

      if (parts.length > 1) {
        normalizedLines.push(...parts);
        continue;
      }
    }

    normalizedLines.push(line);
  }

  return normalizedLines.join('\n');
}
