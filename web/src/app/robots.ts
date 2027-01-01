import type { MetadataRoute } from "next";

// ChainLens dipakai pribadi, jadi mesin pencari diminta tidak merayapi situs ini.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
