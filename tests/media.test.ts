import assert from "node:assert/strict";
import { test } from "node:test";
import { mediaURL, type Media } from "../src/lib/types";
test("mídia do próprio Payload usa URL relativa para next/image em localhost e 127.0.0.1", () => {
  assert.equal(
    mediaURL({
      url: "http://localhost:3000/api/media/file/retrato.png",
    } as Media),
    "/api/media/file/retrato.png",
  );
  assert.equal(
    mediaURL({ url: "/api/media/file/retrato.png" } as Media),
    "/api/media/file/retrato.png",
  );
  assert.equal(mediaURL(undefined), undefined);
});
