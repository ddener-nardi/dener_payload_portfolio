import assert from "node:assert/strict";
import { test } from "node:test";
import { anchorFromHref, clampScroll } from "../src/lib/navigation";
import { authenticated, published } from "../src/cms/access";
test("links externos não são tratados como navegação interna", () => {
  assert.equal(anchorFromHref("#sobre"), "sobre");
  assert.equal(anchorFromHref("https://linkedin.com/in/teste"), null);
  assert.equal(anchorFromHref("#"), null);
  assert.equal(anchorFromHref("#sobre?script=1"), null);
});
test("o scroll nunca passa do fim do documento ou abaixo de zero", () => {
  assert.equal(clampScroll(900, 1100, 800), 300);
  assert.equal(clampScroll(-10, 1100, 800), 0);
  assert.equal(clampScroll(50, 400, 800), 0);
});
test("conteúdo em rascunho não fica público e escrita exige autenticação", () => {
  const anonymous = { req: { user: null } } as Parameters<typeof published>[0];
  const logged = { req: { user: { id: 1 } } } as Parameters<
    typeof published
  >[0];
  assert.deepEqual(published(anonymous), { _status: { equals: "published" } });
  assert.equal(published(logged), true);
  assert.equal(authenticated(anonymous), false);
  assert.equal(authenticated(logged), true);
});
