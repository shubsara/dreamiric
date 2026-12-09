/** Prefer WebM, but preserve native MP4 on browsers that require it. */
export function recordingMimeType(isSupported: (type: string) => boolean): string {
  return ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find(isSupported) ?? "";
}
