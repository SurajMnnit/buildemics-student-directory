export const SITE_NAME = "Buildemics Student Directory";
export const SITE_DESCRIPTION =
  "A public, searchable directory of Buildemics students: school students doing real research with PhD mentors, and the projects and skills they have built.";

export function siteUrl(path = "") {
  const base = (
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000")
  ).replace(/\/$/, "");
  return `${base}${path}`;
}
