/** Tells the admin page that whoever is asking may see it. The gate has turned everyone else away. */
export async function openAdmin(): Promise<Response> {
  return new Response(null, { status: 204 });
}
