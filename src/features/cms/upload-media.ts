import type { CmsMediaChoice } from "./server/schema";

async function submit<T>(query: URLSearchParams, file: File, body?: File): Promise<T> {
  const response = await fetch("/admin/media?" + query, {
    method: "POST", body, redirect: "manual",
    headers: { "Content-Type": file.type, "X-File-Name": encodeURIComponent(file.name) },
  });
  if (!response.ok) {
    const result = response.headers.get("content-type")?.includes("application/json") ? await response.json() : null;
    throw new Error(result?.error ?? "Upload failed. Check your access and try again.");
  }
  return response.json() as Promise<T>;
}

export async function uploadCmsFile(params: URLSearchParams, file: File): Promise<CmsMediaChoice> {
  const query = new URLSearchParams(params);
  const maxBytes = (file.type === "application/pdf" ? 10 : 5) * 1024 * 1024;
  if (file.size > maxBytes) throw new Error("The file exceeds the upload limit.");
  // Keep large transfers below the hosting platform's request-body limit by sending them to private Storage.
  if (file.size <= 4 * 1024 * 1024) return submit<CmsMediaChoice>(query, file, file);
  query.set("phase", "start");
  const { uploadId, signedUrl } = await submit<{ uploadId: string; signedUrl: string }>(query, file);
  const upload = await fetch(signedUrl, {
    method: "PUT", body: file, credentials: "omit", redirect: "error", headers: { "Content-Type": file.type },
  });
  if (!upload.ok) throw new Error("The file transfer failed. Try again.");
  query.set("phase", "complete");
  query.set("uploadId", uploadId);
  return submit<CmsMediaChoice>(query, file);
}
