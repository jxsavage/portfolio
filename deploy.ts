// Publishes the site: check, test, build under BASE_PATH, then force-push build/ as the only commit
// of the gh-pages branch, which GitHub Pages serves. A workflow would need workflow-write access,
// which the agents' GitHub access deliberately lacks.
const remote = Deno.env.get("DEPLOY_REMOTE") ?? "https://github.com/jxsavage/portfolio.git";
const basePath = Deno.env.get("BASE_PATH") ?? "/portfolio";

async function run(cmd: string, args: string[], cwd: string = Deno.cwd(), env: Record<string, string> = {}): Promise<void> {
    const status = await new Deno.Command(cmd, { args, cwd, env, stdout: "inherit", stderr: "inherit" }).spawn().status;
    if (!status.success) {
        throw new Error(`${cmd} ${args.join(" ")} exited ${status.code}`);
    }
}

async function head(): Promise<string> {
    const out = await new Deno.Command("git", { args: ["rev-parse", "--short", "HEAD"], stdout: "piped" }).output();
    return new TextDecoder().decode(out.stdout).trim();
}

await run("deno", ["task", "check"]);
await run("deno", ["task", "test"]);
await run("deno", ["task", "build"], Deno.cwd(), { BASE_PATH: basePath });

const source = await head();
const publish = await Deno.makeTempDir({ prefix: "portfolio-publish-" });
try {
    await run("cp", ["-a", "build/.", publish]);
    await run("git", ["init", "--quiet", "--initial-branch=gh-pages"], publish);
    await run("git", ["add", "--all"], publish);
    await run("git", ["commit", "--quiet", "-m", `Publish ${source}`], publish);
    await run("git", ["push", "--force", remote, "gh-pages:gh-pages"], publish);
} finally {
    await Deno.remove(publish, { recursive: true });
}
console.log(`published ${source} to ${remote} gh-pages under ${basePath}`);
