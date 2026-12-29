import { build } from "vite";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";

// Bundle both modes and their artwork into a single file for file:// launches.
const pieces = Object.fromEntries(
  readdirSync("public/pieces").map((file) => [
    file,
    "data:image/svg+xml;base64," +
      readFileSync("public/pieces/" + file).toString("base64"),
  ]),
);
const { output } = await build({
  plugins: [
    {
      name: "offline-art",
      enforce: "pre",
      transform(code, id) {
        if (!/\/src\/(story|main)\.js$/.test(id)) return;
        return (
          "const artwork=" +
          JSON.stringify(pieces) +
          ";\n" +
          code
            .replace('href="/"', 'href="?"')
            .replace(
              /src="\/pieces\/(.+?\.svg)"/g,
              (_, name) => 'src="${artwork[`' + name + '`]}"',
            )
        );
      },
    },
  ],
  build: {
    write: false,
    cssCodeSplit: false,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
});
const js = output.find((f) => f.type === "chunk").code;
const css = output
  .find((f) => f.fileName.endsWith(".css"))
  .source.replace(/@import[^;]+;/g, "");
const html = readFileSync("index.html", "utf8")
  .replace("</head>", () => "<style>" + css + "</style></head>")
  .replace(
    /<script.*?<\/script>/,
    () =>
      '<script type="module">' +
      js.replaceAll("</script", "<\\/script") +
      "</script>",
  );
writeFileSync("Nightmare-Chess.html", html);
