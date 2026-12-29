import { getDistanceInKm } from "@/lib/route-line";
import { askWiki, type WikiFile } from "@/lib/wiki";

type SearchedPlace = {
  name: string;
  address: string;
  latitude: number;
  longitude: number;
};

export type PlacePhoto = {
  url: string;
  page: string;
  author: string;
  license: string;
  licenseUrl: string | null;
};

const maxArticleDistanceInKm = 5;
const maxPhotoDistanceInKm = 2;
const minWidth = 1000;
const maxAuthorLength = 80;

export async function findPlacePhoto(
  place: SearchedPlace,
): Promise<PlacePhoto | null> {
  const isOwnPin = !place.address;
  if (isOwnPin) return null;

  return (await findArticlePhoto(place)) ?? (await findNearbyPhoto(place));
}

async function findArticlePhoto({ name, latitude, longitude }: SearchedPlace) {
  const articles = await askWiki("en.wikipedia.org", {
    generator: "search",
    gsrsearch: name,
    gsrlimit: "3",
    prop: "pageimages|coordinates",
    piprop: "name",
    pilicense: "free",
  });

  const article = articles.find(({ title, pageimage, coordinates }) => {
    if (!pageimage || !coordinates || !hasSameName(title, name)) return false;
    const [{ lat, lon }] = coordinates;
    const distance = getDistanceInKm([longitude, latitude], [lon, lat]);
    return distance <= maxArticleDistanceInKm;
  });
  return article ? findFile({ titles: `File:${article.pageimage}` }) : null;
}

function findNearbyPhoto({ name, latitude, longitude }: SearchedPlace) {
  const exactName = name.replaceAll('"', "");
  return findFile({
    generator: "search",
    gsrnamespace: "6",
    gsrsearch: `intitle:"${exactName}" filetype:bitmap nearcoord:${maxPhotoDistanceInKm}km,${latitude},${longitude}`,
    gsrlimit: "5",
  });
}

async function findFile(search: Record<string, string>) {
  const pages = await askWiki("commons.wikimedia.org", {
    ...search,
    prop: "imageinfo",
    iiprop: "url|size|mime|extmetadata",
    iiextmetadatafilter: "Artist|LicenseShortName|LicenseUrl",
    iiurlwidth: "1920",
  });
  const files = pages.flatMap(({ imageinfo }) => imageinfo ?? []);
  const goodFiles = files.filter(isGoodPhoto);
  const file = goodFiles.find(({ width, height }) => width > height);
  return toPlacePhoto(file ?? goodFiles[0]);
}

function isGoodPhoto({ mime, width, thumburl, extmetadata }: WikiFile) {
  return (
    mime === "image/jpeg" &&
    width >= minWidth &&
    new URL(thumburl).hostname.endsWith(".wikimedia.org") &&
    Boolean(extmetadata.LicenseShortName)
  );
}

function toPlacePhoto(file?: WikiFile): PlacePhoto | null {
  if (!file) return null;
  const { Artist, LicenseShortName, LicenseUrl } = file.extmetadata;
  const licenseUrl = LicenseUrl?.value ?? "";

  return {
    url: file.thumburl.split("?")[0],
    page: file.descriptionurl,
    author: getAuthor(Artist?.value ?? ""),
    license: LicenseShortName?.value ?? "",
    licenseUrl: licenseUrl.startsWith("http") ? licenseUrl : null,
  };
}

function getAuthor(html: string) {
  const name = html
    .replace(/<[^>]*>/g, " ")
    .replaceAll("&amp;", "&")
    .replace(/\s+/g, " ")
    .trim();
  if (!name || name.length > maxAuthorLength) return "Named on the photo page";
  return name;
}

function getWords(text: string): string[] {
  const plainText = text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  return plainText.match(/[\p{L}\d]+/gu) ?? [];
}

function hasSameName(title: string, name: string) {
  const titleWords = getWords(title);
  return getWords(name).every((word) => titleWords.includes(word));
}
