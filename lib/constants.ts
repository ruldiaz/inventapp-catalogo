export const PAGINATION = {
    DEFAULT_LIMIT: 20,
    MAX_LIMIT: 100,
    MAX_VISIBLE_PAGES: 5,
} as const;

export const SEARCH = {
    MIN_QUERY_LENGTH: 2,
    MAX_QUERY_LENGTH: 100,
    DEBOUNCE_MS: 300,
    SUGGESTIONS_LIMIT: 10,
} as const;
