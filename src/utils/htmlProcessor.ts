export function extractSentences(text: string): string[] {
  // First clean the text
  const cleanText = stripHtmlTags(text).replace(/\s+/g, " ").trim();

  // Improved sentence segmentation
  const sentences = cleanText.split(/(?<=[.!?])\s+/);

  // Filter out empty sentences and trim whitespace
  return sentences.map((s) => s.trim()).filter((s) => s.length > 0);
}

export function stripHtmlTags(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
