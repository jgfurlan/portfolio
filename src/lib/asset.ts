/** The URL of a file in public/, under the base path the site is built for. */
export const asset = (path: string): string => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;
