import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://chongxi.us',
  output: 'static',
  build: {
    inlineStylesheets: 'auto',
  },
});
