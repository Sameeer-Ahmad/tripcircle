const maxSide = 1600;
const jpegQuality = 0.8;

export async function resizePhoto(file: File) {
  const picture = await createImageBitmap(file);
  const longSide = Math.max(picture.width, picture.height);
  const scale = Math.min(1, maxSide / longSide);

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  const drawing = canvas.getContext("2d")!;
  drawing.fillStyle = "white";
  drawing.fillRect(0, 0, canvas.width, canvas.height);
  drawing.drawImage(picture, 0, 0, canvas.width, canvas.height);
  picture.close();

  return new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", jpegQuality),
  );
}
