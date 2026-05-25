export const cleanExtractedText = (rawText: string) =>
  rawText
    .replace(/\r/g, "\n")
    .replace(/-\n(?=\w)/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();

export const countWords = (text: string) => {
  const matches = text.match(/\S+/g);
  return matches?.length ?? 0;
};

export const chunkText = (text: string, maxChars = 12000) => {
  const paragraphs = text.split(/\n{2,}/);
  const chunks: string[] = [];
  let current = "";

  for (const paragraph of paragraphs) {
    const next = current ? `${current}\n\n${paragraph}` : paragraph;
    if (next.length > maxChars && current) {
      chunks.push(current);
      current = paragraph;
    } else {
      current = next;
    }
  }

  if (current) chunks.push(current);
  return chunks;
};
