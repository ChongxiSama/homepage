/// <reference types="astro/client" />

declare module 'splitting' {
  interface SplittingOptions {
    target?: string | Element | NodeList | Element[];
    by?: string;
    key?: string;
  }

  export default function Splitting(options?: SplittingOptions): unknown[];
}
