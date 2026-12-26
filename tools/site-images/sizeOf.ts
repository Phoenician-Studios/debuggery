const pngSignature = 0x89504e47;

/** The width and height that a PNG or JPEG file says it has, such as "192x192". */
export function sizeOf(image: Buffer): string {
  if (image.readUInt32BE(0) === pngSignature) {
    return `${image.readUInt32BE(16)}x${image.readUInt32BE(20)}`;
  }
  return jpegSize(image);
}

/** A JPEG is a row of parts that each start with FF, a kind and a length. One of them has the size. */
function jpegSize(image: Buffer): string {
  let start = 2;
  while (start + 9 <= image.length && image[start] === 0xff) {
    const kind = image.readUInt8(start + 1);
    // C0 is an ordinary JPEG, and C2 is one that sharpens while it loads.
    if (kind === 0xc0 || kind === 0xc2) {
      return `${image.readUInt16BE(start + 7)}x${image.readUInt16BE(start + 5)}`;
    }
    start += 2 + image.readUInt16BE(start + 2);
  }
  throw new Error('Not a PNG or a JPEG with a size');
}
