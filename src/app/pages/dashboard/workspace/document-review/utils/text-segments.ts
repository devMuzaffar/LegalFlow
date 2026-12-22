/*
   Text Segments

   Splits a message body into typed segments around AI findings so highlights
   render with `@for` + `<mark>` instead of `[innerHTML]`. Overlaps are clamped
   to the first finding that claims a character range.
*/

import { MockAIFinding, TextSegment } from '@models/review.models';

// Helpers
/** Builds the segment list for one message, findings sorted by offset. */
export function buildSegments(
    body: string,
    findings: readonly MockAIFinding[],
    messageId: string,
): TextSegment[] {
    const mine = findings
        .filter((f) => f.messageId === messageId)
        .slice()
        .sort((a, b) => a.start - b.start);

    // No findings → single plain segment
    if (!mine.length) {
        return [{ text: body }];
    }

    const segments: TextSegment[] = [];
    let cursor = 0;

    for (const finding of mine) {
        const start = Math.max(finding.start, cursor);
        const end = Math.min(finding.end, body.length);

        if (end <= start) continue;

        if (start > cursor) {
            segments.push({ text: body.slice(cursor, start) });
        }

        segments.push({ text: body.slice(start, end), finding });
        cursor = end;
    }

    if (cursor < body.length) {
        segments.push({ text: body.slice(cursor) });
    }

    return segments;
}