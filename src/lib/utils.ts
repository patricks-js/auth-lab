export function randomBase64String(len = 24) {
  const bytes = new Uint8Array(len);
  crypto.getRandomValues(bytes);
  return Buffer.from(bytes).toString("base64");
}
