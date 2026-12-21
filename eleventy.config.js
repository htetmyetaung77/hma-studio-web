export default function (config) {
  config.addPassthroughCopy({ "src/assets": "assets", "src/sw.js": "sw.js" });
  return { dir: { input: "src", includes: "_includes", output: "_site" }, markdownTemplateEngine: "njk", htmlTemplateEngine: "njk" };
}
