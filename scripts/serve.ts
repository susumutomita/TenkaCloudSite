import { join, normalize } from "node:path";

/** Serves a folder on this machine the way the published site does: `/a/` is `/a/index.html`. */
export function serve(directory: string, port = 0) {
  return Bun.serve({
    hostname: "127.0.0.1",
    port,
    async fetch(request) {
      const path = normalize(decodeURIComponent(new URL(request.url).pathname));
      const file = Bun.file(join(directory, path.endsWith("/") ? `${path}index.html` : path));
      if (await file.exists()) return new Response(file);
      const missing = Bun.file(join(directory, "404.html"));
      return new Response((await missing.exists()) ? missing : "Not found", { status: 404 });
    },
  });
}

if (import.meta.main) {
  const directory = process.argv[2] ?? "dist";
  console.log(`${directory}: ${serve(directory, 4610).url}`);
}
