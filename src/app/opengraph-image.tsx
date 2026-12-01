import { ogImage, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Buildemics Student Directory";

export default function Image() {
  return ogImage({
    title: "Students doing real research",
    subtitle: "A searchable directory of Buildemics students, their research, projects and skills.",
    chips: ["Research", "Projects", "Skills"],
  });
}
