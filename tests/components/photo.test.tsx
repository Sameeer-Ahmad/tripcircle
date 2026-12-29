import { render, screen } from "@testing-library/react";
import { Photo } from "@/components/ui/photo";

const size = { alt: "Beach", width: 160, height: 120 };

test("loads a small photo from Wikimedia for a small space", () => {
  const src = "https://thumb.wikimedia.org/beach.jpg/1920px-beach.jpg";
  render(<Photo src={src} {...size} />);
  expect(screen.getByAltText("Beach")).toHaveAttribute(
    "src",
    "https://thumb.wikimedia.org/beach.jpg/500px-beach.jpg",
  );
});

test("our own photos still go through our server", () => {
  render(<Photo src="/photos/places/baga-beach.jpg" {...size} />);
  expect(screen.getByAltText("Beach").getAttribute("src")).toContain("_next");
});
