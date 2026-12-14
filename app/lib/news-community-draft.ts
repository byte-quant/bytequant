type SourceHeadline = { title: string; url: string; source: string };
type ReadingNote = { title: string; facts: string };

export function newsCommunityDraft(item: SourceHeadline, note?: ReadingNote | null) {
  // Attach the public source, not its feed excerpt, to the editable local draft.
  return { title: note?.title ?? item.title, body: note?.facts ?? "", url: item.url, source: item.source };
}
