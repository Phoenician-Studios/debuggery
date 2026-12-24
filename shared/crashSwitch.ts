/**
 * Whether the site counts crashes in visitors' browsers. While it's off, nothing is sent, the API has
 * no route for it and the privacy page doesn't mention it. ADR 0031 has to be accepted first.
 */
export const collectsCrashes: boolean = false;
