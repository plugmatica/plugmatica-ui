import type { I18nBundleLoader, I18nBundleResponse } from "./types";

/** Options for the HTTP-backed runtime translation bundle loader. */
export type HttpI18nBundleLoaderOptions = {
  /** Base path of the runtime i18n bundle endpoint. */
  basePath?: string;
  /**
   * Fetch implementation used to request bundles.
   * @param input Request URL or request object.
   * @param init Optional fetch request options.
   * @returns The HTTP response promise.
   */
  fetcher?: typeof fetch;
  /**
   * Supplies request headers for each bundle request.
   * @returns Headers to attach to the HTTP bundle request.
   */
  headers?: () => HeadersInit;
};

/**
 * Creates an i18n bundle loader backed by Plugmatica's HTTP bundle endpoint.
 * @param options Endpoint, fetch implementation, and optional request headers.
 * @returns A bundle loader suitable for `RuntimeI18nRegistry`.
 */
export function createHttpI18nBundleLoader({
  basePath = "/api/i18n/bundles",
  fetcher = fetch,
  headers,
}: HttpI18nBundleLoaderOptions = {}): I18nBundleLoader {
  // Remove trailing slashes in linear time without regex backtracking.
  let endpointEnd = basePath.length;
  while (endpointEnd > 0 && basePath[endpointEnd - 1] === "/") {
    endpointEnd -= 1;
  }

  const endpoint = basePath.slice(0, endpointEnd);

  return async ({ locale, namespaces, signal }) => {
    const query = new URLSearchParams();
    query.set("namespaces", namespaces.join(","));

    const response = await fetcher(
      `${endpoint}/${encodeURIComponent(locale)}?${query.toString()}`,
      {
        method: "GET",
        credentials: "same-origin",
        headers: headers?.(),
        signal,
      },
    );

    if (!response.ok) {
      throw new Error(
        `Failed to load i18n bundle (${response.status} ${response.statusText}).`,
      );
    }

    return (await response.json()) as I18nBundleResponse;
  };
}
