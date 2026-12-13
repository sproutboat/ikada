import "astro";

declare module "astro" {
  interface AstroClientDirectives {
    "client:late"?: boolean;
  }
}
