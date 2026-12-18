import assert from "node:assert/strict";
import { test } from "node:test";
import { filmScale, nearestFrame } from "../src/lib/film";

test("a transição do filme mantém a proporção e cobre a janela em qualquer ponto", () => {
  for (const [vw, vh, slot] of [
    [390, 844, 342],
    [1280, 800, 450],
    [1920, 800, 550],
  ]) {
    for (const p of [0, 0.2, 0.5, 0.9, 1]) {
      const w = vw + (slot - vw) * p;
      const h = vh + ((slot * 9) / 16 - vh) * p;
      const { x, y, imageX, imageY } = filmScale(vw, vh, w, h);
      assert.ok(Math.abs(x * vw - w) < 1e-6 && Math.abs(y * vh - h) < 1e-6);
      assert.ok(imageX >= 1 && imageY >= 1);
      assert.ok(Math.abs((w * imageX) / (h * imageY) - 16 / 9) < 1e-6);
    }
  }
});

test("o filme busca o quadro pronto mais próximo nos dois sentidos", () => {
  const ready = (i: number) => [1, 13, 48].includes(i);
  assert.equal(nearestFrame(0, 50, ready), 1);
  assert.equal(nearestFrame(13, 50, ready), 13);
  assert.equal(nearestFrame(12, 50, ready), 13);
  assert.equal(nearestFrame(49, 50, ready), 48);
  assert.equal(
    nearestFrame(0, 50, () => false),
    -1,
  );
});
