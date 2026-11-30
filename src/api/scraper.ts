import { apiClient } from "@/api/client";
import type {
  GeminiConfig,
  GeminiPrompt,
  PromoteToDatabankResult,
  ScraperBBox,
  ScraperCategory,
  ScraperDataset,
  ScraperFilterJob,
  ScraperFilterPrompt,
  ScraperImage,
  ScraperLabelJob,
  ScraperSession,
  ScraperSessionConfig,
  ScraperStats,
} from "@/types/scraper";

export async function getScraperDatasets(): Promise<ScraperDataset[]> {
  const { data } = await apiClient.get<{ datasets: ScraperDataset[] }>(
    "/v1/scraper/datasets",
  );
  return data.datasets;
}

export async function createScraperDataset(
  name: string,
  description?: string,
): Promise<ScraperDataset> {
  const { data } = await apiClient.post<ScraperDataset>("/v1/scraper/datasets", {
    name,
    description,
  });
  return data;
}

export async function batchAssignDataset(
  imageIds: string[],
  datasetId: string | null,
): Promise<{ updated_count: number }> {
  const { data } = await apiClient.post<{ updated_count: number }>(
    "/v1/scraper/images/batch-dataset",
    { image_ids: imageIds, dataset_id: datasetId },
  );
  return data;
}

export async function getCategories(datasetId?: string): Promise<ScraperCategory[]> {
  const { data } = await apiClient.get<{ categories: ScraperCategory[] }>(
    "/v1/scraper/categories",
    { params: datasetId ? { dataset_id: datasetId } : undefined },
  );
  return data.categories;
}

export async function createCategory(
  name: string,
  description?: string,
  ocr_type?: string,
): Promise<ScraperCategory> {
  const { data } = await apiClient.post<ScraperCategory>(
    "/v1/scraper/categories",
    { name, description, ocr_type },
  );
  return data;
}

export async function updateCategory(
  id: string,
  updates: { name?: string; description?: string },
): Promise<ScraperCategory> {
  const { data } = await apiClient.put<ScraperCategory>(
    `/v1/scraper/categories/${id}`,
    updates,
  );
  return data;
}

export async function deleteCategory(id: string): Promise<void> {
  await apiClient.delete(`/v1/scraper/categories/${id}`);
}

export async function startScrape(
  config: ScraperSessionConfig,
): Promise<ScraperSession> {
  const { data } = await apiClient.post<ScraperSession>(
    "/v1/scraper/sessions",
    config,
  );
  return data;
}

export async function getSessions(params?: {
  category_id?: string;
  status?: string;
  limit?: number;
  offset?: number;
}): Promise<{ sessions: ScraperSession[]; total: number }> {
  const { data } = await apiClient.get<{
    sessions: ScraperSession[];
    total: number;
  }>("/v1/scraper/sessions", { params });
  return data;
}

export async function getSession(
  id: string,
): Promise<ScraperSession & { images: ScraperImage[] }> {
  const { data } = await apiClient.get<{
    session: ScraperSession & { images: ScraperImage[] };
  }>(`/v1/scraper/sessions/${id}`);
  return data.session;
}

export async function stopSession(id: string): Promise<void> {
  await apiClient.post(`/v1/scraper/sessions/${id}/stop`);
}

export async function getImages(params?: {
  category_id?: string;
  session_id?: string;
  dataset_id?: string;
  search?: string;
  has_ground_truth?: boolean;
  provider?: string;
  has_license?: boolean;
  min_width?: number;
  max_width?: number;
  min_height?: number;
  max_height?: number;
  sort_by?: string;
  limit?: number;
  offset?: number;
}): Promise<{ images: ScraperImage[]; total: number }> {
  const { data } = await apiClient.get<{
    images: ScraperImage[];
    total: number;
  }>("/v1/scraper/images", { params });
  return data;
}

export async function batchDeleteImages(
  imageIds: string[],
): Promise<{ deleted_count: number }> {
  const { data } = await apiClient.post<{ deleted_count: number }>(
    "/v1/scraper/images/batch-delete",
    { image_ids: imageIds },
  );
  return data;
}

export async function batchUpdateImageCategory(
  imageIds: string[],
  categoryId: string | null,
): Promise<{ updated_count: number }> {
  const { data } = await apiClient.post<{ updated_count: number }>(
    "/v1/scraper/images/batch-category",
    { image_ids: imageIds, category_id: categoryId },
  );
  return data;
}

export function getImageUrl(id: string): string {
  return apiClient.getUri({ url: `/v1/scraper/images/${id}/file` });
}

/**
 * Fetch through the configured API client so preview thumbnails also work when
 * the API is hosted on another origin or requires an X-API-Key header.
 */
export async function getImageBlob(id: string): Promise<Blob> {
  const { data } = await apiClient.get<Blob>(`/v1/scraper/images/${id}/file`, {
    responseType: "blob",
  });
  return data;
}

export async function deleteImage(id: string): Promise<void> {
  await apiClient.delete(`/v1/scraper/images/${id}`);
}

export async function updateImageCategory(
  id: string,
  categoryId: string | null,
): Promise<ScraperImage> {
  const { data } = await apiClient.post<ScraperImage>(
    `/v1/scraper/images/${id}/category`,
    { category_id: categoryId },
  );
  return data;
}

export async function getStats(datasetId?: string): Promise<ScraperStats> {
  const { data } = await apiClient.get<ScraperStats>("/v1/scraper/stats", {
    params: datasetId ? { dataset_id: datasetId } : undefined,
  });
  return data;
}

export async function updateImageGroundTruth(
  id: string,
  groundTruth: string | null,
  bbox?: ScraperBBox | null,
): Promise<ScraperImage> {
  const { data } = await apiClient.put<ScraperImage>(
    `/v1/scraper/images/${id}/ground-truth`,
    { ground_truth: groundTruth, bbox: bbox ?? null },
  );
  return data;
}

export async function promoteToDatabank(
  imageIds: string[],
  opts?: { ocr_type?: string; dataset_id?: string },
): Promise<PromoteToDatabankResult> {
  const { data } = await apiClient.post<PromoteToDatabankResult>(
    "/v1/scraper/promote-to-databank",
    { image_ids: imageIds, ocr_type: opts?.ocr_type, dataset_id: opts?.dataset_id },
  );
  return data;
}

export async function startLabelJob(body: {
  category_id?: string;
  session_id?: string;
  prompt?: string;
  model?: string;
  api_key?: string;
  limit?: number;
}): Promise<ScraperLabelJob> {
  const { data } = await apiClient.post<{ job: ScraperLabelJob }>(
    "/v1/scraper/label-jobs",
    body,
  );
  return data.job;
}

export async function getLabelJob(id: string): Promise<ScraperLabelJob> {
  const { data } = await apiClient.get<{ job: ScraperLabelJob }>(
    `/v1/scraper/label-jobs/${id}`,
  );
  return data.job;
}

export async function stopLabelJob(id: string): Promise<ScraperLabelJob> {
  const { data } = await apiClient.post<{ job: ScraperLabelJob }>(
    `/v1/scraper/label-jobs/${id}/stop`,
  );
  return data.job;
}

export async function listLabelJobs(params?: {
  category_id?: string;
  limit?: number;
}): Promise<ScraperLabelJob[]> {
  const { data } = await apiClient.get<{ jobs: ScraperLabelJob[] }>(
    "/v1/scraper/label-jobs",
    { params },
  );
  return data.jobs;
}

export async function getGeminiPrompts(): Promise<GeminiPrompt[]> {
  const { data } = await apiClient.get<{ prompts: GeminiPrompt[] }>(
    "/v1/scraper/prompts",
  );
  return data.prompts;
}

export async function getGeminiConfig(): Promise<GeminiConfig> {
  const { data } = await apiClient.get<GeminiConfig>(
    "/v1/scraper/gemini-config",
  );
  return data;
}

export async function extractWithGemini(
  id: string,
  params: { prompt: string; api_key?: string; model?: string },
): Promise<{
  extracted_value: string;
  model: string;
  prompt: string;
  bbox?: ScraperBBox | null;
}> {
  const { data } = await apiClient.post<{
    extracted_value: string;
    model: string;
    prompt: string;
    bbox?: ScraperBBox | null;
  }>(`/v1/scraper/images/${id}/extract-gemini`, params);
  return data;
}

// ---------------------------------------------------------------------------
// Qwen2.5-VL 7B Garbage Filter Jobs & Reusable Prompts
// ---------------------------------------------------------------------------

export async function startFilterJob(body: {
  category_id?: string;
  dataset_id?: string;
  garbage_category_id?: string;
  valid_category_id?: string;
  image_ids?: string[];
  prompt?: string;
  model?: string;
  unlabeled_only?: boolean;
  limit?: number;
}): Promise<ScraperFilterJob> {
  const { data } = await apiClient.post<{ job: ScraperFilterJob }>(
    "/v1/scraper/filter-jobs",
    body,
  );
  return data.job;
}

export async function getFilterJob(id: string): Promise<ScraperFilterJob> {
  const { data } = await apiClient.get<{ job: ScraperFilterJob }>(
    `/v1/scraper/filter-jobs/${id}`,
  );
  return data.job;
}

export async function stopFilterJob(id: string): Promise<ScraperFilterJob> {
  const { data } = await apiClient.post<{ job: ScraperFilterJob }>(
    `/v1/scraper/filter-jobs/${id}/stop`,
  );
  return data.job;
}

export async function listFilterJobs(params?: {
  category_id?: string;
  limit?: number;
}): Promise<ScraperFilterJob[]> {
  const { data } = await apiClient.get<{ jobs: ScraperFilterJob[] }>(
    "/v1/scraper/filter-jobs",
    { params },
  );
  return data.jobs;
}

export async function getFilterPrompts(): Promise<ScraperFilterPrompt[]> {
  const { data } = await apiClient.get<{ prompts: ScraperFilterPrompt[] }>(
    "/v1/scraper/filter-prompts",
  );
  return data.prompts;
}

export async function createFilterPrompt(body: {
  name: string;
  prompt: string;
  description?: string;
}): Promise<ScraperFilterPrompt> {
  const { data } = await apiClient.post<{ prompt: ScraperFilterPrompt }>(
    "/v1/scraper/filter-prompts",
    body,
  );
  return data.prompt;
}

export async function updateFilterPrompt(
  id: string,
  body: { name?: string; prompt?: string; description?: string },
): Promise<ScraperFilterPrompt> {
  const { data } = await apiClient.put<{ prompt: ScraperFilterPrompt }>(
    `/v1/scraper/filter-prompts/${id}`,
    body,
  );
  return data.prompt;
}

export async function deleteFilterPrompt(id: string): Promise<boolean> {
  const { data } = await apiClient.delete<{ deleted: boolean }>(
    `/v1/scraper/filter-prompts/${id}`,
  );
  return data.deleted;
}
