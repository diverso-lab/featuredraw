/** A light version of a #rrggbb colour, for the background of a highlighted feature. */
export function tint(color: string): string {
  const light = (i: number) => {
    const channel = parseInt(color.slice(i, i + 2), 16);
    return Math.round(channel * 0.16 + 255 * 0.84).toString(16).padStart(2, "0");
  };
  return `#${light(1)}${light(3)}${light(5)}`;
}
