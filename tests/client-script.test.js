const { expect } = require("chai");
const fs = require("fs");
const vm = require("vm");

describe("M10 Customer + Owner browser script", function () {
  const html = fs.readFileSync("index.html", "utf8");
  const scripts = [...html.matchAll(/<script\\b[^>]*>([\\s\\S]*?)<\\/script>/gi)]
    .map(match => match[1])
    .filter(source => source.trim().length > 0);

  it("contains at least one executable inline script", function () {
    expect(scripts.length).to.be.greaterThan(0);
  });

  it("parses every inline script without JavaScript syntax errors", function () {
    scripts.forEach((source, index) => {
      new vm.Script(source, { filename: "index.html:inline-script-" + (index + 1) });
    });
  });

  it("remains bound to the TEST LAB Firebase project and owner", function () {
    expect(html).to.include("PROJECT='sarisari-test-lab'");
    expect(html).to.include("OWNER_UID='ViCadvue0IM7qWO7br5gm0Wzyng1'");
    expect(html).to.include("noindex,nofollow");
    expect(html).not.to.include("PROJECT='sarisaristore321-1f24b'");
  });

  it("includes customer quote acceptance and owner order actions", function () {
    [
      "acceptQuote",
      "Confirm final fee &amp; send quote",
      "Verify received payment",
      "Confirm order",
      "Cancel order"
    ].forEach(label => expect(html).to.include(label));
  });
});
