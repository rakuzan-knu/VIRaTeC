export const storyId = (unit: number) => `u${unit}-full-story`;

export const countWords = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;
