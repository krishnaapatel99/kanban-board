const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";

const ALLOWED_TYPES = [
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/gif",
  "image/webp",
  "application/pdf",
];

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

// Pure validation, no network call - easy to unit test.
export function validateFile(file) {
  if (!file) return { valid: false, error: "No file selected." };
  if (!ALLOWED_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: "Unsupported file type. Please upload an image or PDF.",
    };
  }
  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, error: "File is too large (max 5MB)." };
  }
  return { valid: true, error: null };
}

// Uploads a pre-validated file to the backend and returns
// { url, name, type } on success, or throws on failure.
export async function uploadFile(file) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${SOCKET_URL}/api/upload`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || "Upload failed.");
  }

  return response.json();
}

export function isImageType(mimeType) {
  return typeof mimeType === "string" && mimeType.startsWith("image/");
}
