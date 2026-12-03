const assert = require("node:assert/strict");
const fs = require("fs");
const vm = require("vm");

describe("M10 Customer + Owner browser script", function () {
  const html = fs.readFileSync("index.html", "utf8");
  const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)]
    .map(match => match[1])
    .filter(source => source.trim().length > 0);

  it("contains at least one executable inline script", function () {
    assert.ok(scripts.length > 0);
  });

  it("parses every inline script without JavaScript syntax errors", function () {
    scripts.forEach((source, index) => {
      new vm.Script(source, { filename: "index.html:inline-script-" + (index + 1) });
    });
  });

  it("remains bound to the TEST LAB Firebase project and owner", function () {
    assert.ok(html.includes("PROJECT='sarisari-test-lab'"));
    assert.ok(html.includes("OWNER_UID='ViCadvue0IM7qWO7br5gm0Wzyng1'"));
    assert.ok(html.includes("noindex,nofollow"));
    assert.ok(!html.includes("PROJECT='sarisaristore321-1f24b'"));
  });

  it("creates customer orders with a create-only precondition", function () {
    assert.ok(
      html.includes("currentDocument:{exists:false}"),
      "customer order writes must never overwrite an existing order"
    );
  });

  it("includes customer quote acceptance and owner order actions", function () {
    [
      "acceptQuote",
      "Confirm final fee &amp; send quote",
      "Verify received payment",
      "Confirm order",
      "Cancel order"
    ].forEach(label => assert.ok(html.includes(label), "missing " + label));
  });
});
