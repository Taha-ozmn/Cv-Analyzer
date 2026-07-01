import { File } from 'expo-file-system';

function decodePdfString(value: string): string {
  return value
    .replace(/\\n/g, '\n')
    .replace(/\\r/g, '\r')
    .replace(/\\t/g, '\t')
    .replace(/\\\(/g, '(')
    .replace(/\\\)/g, ')')
    .replace(/\\\\/g, '\\');
}

function extractFromParentheses(content: string): string[] {
  const parts: string[] = [];
  const regex = /\(([^)\\]*(?:\\.[^)\\]*)*)\)\s*(?:Tj|'|\d)/g;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(content)) !== null) {
    const decoded = decodePdfString(match[1]).trim();
    if (decoded.length > 1) {
      parts.push(decoded);
    }
  }

  return parts;
}

function extractFromHexStrings(content: string): string[] {
  const parts: string[] = [];
  const regex = /<([0-9A-Fa-f]+)>\s*(?:Tj|'|\d)/g;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(content)) !== null) {
    const hex = match[1];
    let text = '';
    for (let i = 0; i < hex.length; i += 2) {
      const code = parseInt(hex.slice(i, i + 2), 16);
      if (code >= 32 && code <= 126) {
        text += String.fromCharCode(code);
      }
    }
    if (text.trim().length > 1) {
      parts.push(text.trim());
    }
  }

  return parts;
}

function cleanExtractedText(text: string): string {
  return text
    .replace(/\s+/g, ' ')
    .replace(/[^\w\s@.,+\-()/:;%ğüşıöçĞÜŞİÖÇ]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function extractTextFromPdf(uri: string): Promise<string> {
  try {
    const file = new File(uri);
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);

    let content = '';
    const chunkSize = 65536;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      const chunk = bytes.subarray(i, i + chunkSize);
      content += String.fromCharCode(...chunk);
    }

    const textParts = [...extractFromParentheses(content), ...extractFromHexStrings(content)];
    const uniqueParts = [...new Set(textParts)];
    const joined = cleanExtractedText(uniqueParts.join(' '));

    if (joined.length >= 80) {
      return joined;
    }

    const streamMatches = content.match(/stream[\s\S]*?endstream/g) ?? [];
    const streamText = streamMatches
      .map((block) => block.replace(/stream|endstream/g, ''))
      .join(' ');
    const fallback = cleanExtractedText(streamText);

    return fallback.length >= 40 ? fallback : joined;
  } catch {
    return '';
  }
}

export function generateAnalysisId(): string {
  return `analysis_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}
