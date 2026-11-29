export interface SearchResult {
  url: string;
  excerpt: string;
  meta: {
    title?: string;
    category?: string;
  };
}

export interface SearchResultReference {
  data(): Promise<SearchResult>;
}

interface Pagefind {
  options(options: { baseUrl: string }): Promise<void>;

  search(query: string): Promise<{
    results: SearchResultReference[];
  }>;
}

const base = import.meta.env.BASE_URL.replace(/\/$/, "");

let pagefindPromise: Promise<Pagefind> | undefined;

// Load Pagefind only when needed.
function loadPagefind(): Promise<Pagefind> {
  if (!pagefindPromise) {
    const moduleUrl = `${base}/pagefind/pagefind.js`;

    pagefindPromise = import(/* @vite-ignore */ moduleUrl)
      .then(async (pagefind: Pagefind) => {
        await pagefind.options({
          baseUrl: `${base}/`,
        });

        return pagefind;
      })
      .catch((error) => {
        pagefindPromise = undefined;
        throw error;
      });
  }

  return pagefindPromise;
}

// Search the Pagefind index.
export async function searchPublications(
  query: string,
): Promise<SearchResultReference[]> {
  const pagefind = await loadPagefind();
  const response = await pagefind.search(query);

  return response.results;
}

// Load only the results required for the current page.
export async function loadSearchResults(
  results: SearchResultReference[],
  offset: number,
  limit: number,
): Promise<SearchResult[]> {
  return Promise.all(
    results
      .slice(offset, offset + limit)
      .map((result) => result.data()),
  );
}

// Generate a shareable search URL.
export function getSearchUrl(
  query: string,
  page = 1,
): string {
  const params = new URLSearchParams({
    q: query,
  });

  if (page > 1) {
    params.set("page", String(page));
  }

  return `${base}/busca/?${params.toString()}`;
}

// Create a search result element.
export function createSearchResult(
  result: SearchResult,
): HTMLAnchorElement {
  const link = document.createElement("a");

  link.className = "search-result";
  link.href = result.url;

  if (result.meta.category) {
    const category = document.createElement("span");

    category.className = "search-result-category";
    category.textContent = result.meta.category;

    link.append(category);
  }

  const title = document.createElement("h3");

  title.textContent = result.meta.title ?? "Publicação";

  const excerpt = document.createElement("p");

  // Preserve search highlights without injecting HTML.
  const parsed = new DOMParser().parseFromString(
    result.excerpt,
    "text/html",
  );

  for (const node of parsed.body.childNodes) {
    if (
      node instanceof HTMLElement &&
      node.tagName === "MARK"
    ) {
      const mark = document.createElement("mark");

      mark.textContent = node.textContent;
      excerpt.append(mark);
    } else {
      excerpt.append(node.textContent ?? "");
    }
  }

  link.append(title, excerpt);

  return link;
}

// Render search results inside a container.
export function renderSearchResults(
  container: HTMLElement,
  results: SearchResult[],
): void {
  container.replaceChildren(
    ...results.map(createSearchResult),
  );
}