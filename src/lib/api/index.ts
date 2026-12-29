import type { WeddingApi } from "./contract";
import { createHttpApi } from "./http";
import { sampleApi } from "./sample";

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

export const api: WeddingApi = baseUrl ? createHttpApi(baseUrl) : sampleApi;
