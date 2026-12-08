/** Only same-site relative paths are allowed as post-login destinations. */
export function safeNextPath(value: unknown, fallback = "/trilhas"): string {
  return typeof value === "string" &&
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !value.includes("\\")
    ? value
    : fallback;
}
