export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const ASSET_BASE = process.env.NEXT_PUBLIC_ASSET_BASE ?? BASE_PATH;

export function baseUrl(path: string): string {
  if (!path) return path;
  if (/^https?:\/\//i.test(path) || path.startsWith("data:") || path.startsWith("blob:")) {
    return path;
  }
  if (!BASE_PATH || path.startsWith(`${BASE_PATH}/`)) return path;
  return path.startsWith("/") ? `${BASE_PATH}${path}` : `${BASE_PATH}/${path}`;
}

export function assetUrl(path: string): string {
  if (!path) return path;
  if (/^https?:\/\//i.test(path) || path.startsWith("data:") || path.startsWith("blob:")) {
    return path;
  }
  if (!ASSET_BASE || path.startsWith(`${ASSET_BASE}/`)) return path;
  return path.startsWith("/") ? `${ASSET_BASE}${path}` : `${ASSET_BASE}/${path}`;
}
