type Measure = (text: string, size: number) => number;

function wrap(text: string, width: (part: string) => number, max: number) {
  const lines: string[] = [];
  for (const paragraph of text.split("\n")) {
    let line = "";
    for (const word of paragraph.split(/\s+/)) {
      const longer = line ? `${line} ${word}` : word;
      if (width(longer) <= max) {
        line = longer;
        continue;
      }
      if (line) lines.push(line);
      line = "";
      // A word wider than the paper (a link, "hahahaha...") is cut into pieces.
      for (const char of word) {
        if (line && width(line + char) > max) {
          lines.push(line);
          line = "";
        }
        line += char;
      }
    }
    lines.push(line);
  }
  return lines;
}

/** Breaks text into lines at the biggest size that fits the box. Too long even at the smallest size: it ends with "…". */
export function fitText(
  text: string,
  measure: Measure,
  box: { width: number; height: number },
  sizes: { max: number; min: number; lineHeight: number },
): { size: number; lines: string[] } {
  for (let size = sizes.max; ; size = Math.max(size - 4, sizes.min)) {
    const width = (part: string) => measure(part, size);
    const lines = wrap(text, width, box.width);
    const room = Math.floor(box.height / (size * sizes.lineHeight));
    if (lines.length <= room) return { size, lines };
    if (size > sizes.min) continue;

    const last = [...lines[room - 1]];
    while (last.length && width(`${last.join("")}…`) > box.width) last.pop();
    return {
      size,
      lines: [...lines.slice(0, room - 1), `${last.join("").trimEnd()}…`],
    };
  }
}
