import process from "node:process";
import { defineConfig } from "vite";
import { sveltekit } from "@sveltejs/kit/vite";
import adapterStatic from "@sveltejs/adapter-static";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";
import tailwindcss from "@tailwindcss/vite";

// Kit reads its configuration from here rather than a svelte.config.js: since Kit 2.62 options passed
// to the plugin replace that file, which keeps the package to one .mjs config.
export default defineConfig({
    plugins: [
        tailwindcss(),
        await sveltekit({
            preprocess: vitePreprocess(),
            // `strict` is what turns "a route was not prerendered" into a failed build rather than a
            // silently dynamic page GitHub Pages cannot serve.
            adapter: adapterStatic({ pages: "build", assets: "build", strict: true }),
            prerender: { handleHttpError: "fail", handleMissingId: "fail" },
            // Empty at a custom domain, "/<repo>" at a project-pages subpath; the workflow supplies it.
            paths: { base: process.env.BASE_PATH ?? "" },
        }),
    ],
});
