/**
 * Whether the site counts crashes in visitors' browsers, as ADR 0032 describes. Turn it off and nothing
 * is sent, the API has no route for it and the privacy page doesn't mention it.
 */
export const collectsCrashes: boolean = true;
