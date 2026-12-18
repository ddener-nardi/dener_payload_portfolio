// The window scales from viewport to slot. Compensate on the canvas
// to keep 16:9 frames centered and cropped like object-fit: cover.
export function filmScale(
  viewWidth: number,
  viewHeight: number,
  width: number,
  height: number,
) {
  const aspect = width / height / (16 / 9);
  return {
    x: width / viewWidth,
    y: height / viewHeight,
    imageX: Math.max(1, 1 / aspect),
    imageY: Math.max(1, aspect),
  };
}

export function nearestFrame(
  index: number,
  count: number,
  accepts: (n: number) => boolean,
) {
  for (let distance = 0; distance < count; distance++) {
    const before = index - distance;
    const after = index + distance;
    if (before >= 0 && accepts(before)) return before;
    if (distance && after < count && accepts(after)) return after;
  }
  return -1;
}
