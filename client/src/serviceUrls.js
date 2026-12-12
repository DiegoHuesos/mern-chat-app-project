const apiOrigin = (import.meta.env.VITE_API_ORIGIN || "http://localhost:8800").replace(/\/+$/, "");

export const API_BASE_URL = `${apiOrigin}/api`;
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:8900";
export const IMAGE_BASE_URL = `${(import.meta.env.VITE_PUBLIC_FOLDER || `${apiOrigin}/images`).replace(/\/+$/, "")}/`;
