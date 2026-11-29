export const siteConfig = {
  name: "Lyricove",
  description:
    "Discover song lyrics, explore artists, and keep track of the music you love.",
  url: "https://lyricove.vercel.app",
  ogImage: "/og-image.png",
  links: {
    github: "https://github.com",
  },
} as const;

export type SiteConfig = typeof siteConfig;
