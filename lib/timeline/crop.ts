/** The part of a photo that CSS "object-fit: cover" with this "object-position" would show in a 16:10 frame. */
export function cropBox(width: number, height: number, focus: string) {
  const match = /^(\d+(?:\.\d+)?)% (\d+(?:\.\d+)?)%$/.exec(focus);
  if (!match || Number(match[1]) > 100 || Number(match[2]) > 100)
    throw new Error(`Focus must look like "50% 38%", not "${focus}"`);
  const w = Math.min(width, Math.floor(height * 1.6));
  const h = Math.min(height, Math.floor(width / 1.6));
  return {
    left: Math.round(((width - w) * Number(match[1])) / 100),
    top: Math.round(((height - h) * Number(match[2])) / 100),
    width: w,
    height: h,
  };
}
