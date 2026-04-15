import { Html, Head, Main, NextScript } from 'next/document';

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        {/* Preconnect to image CDN and other critical origins */}
        <link rel="preconnect" href="https://res.cloudinary.com" crossOrigin="" />
        {/* Preload custom fonts if any */}
        {/* <link rel="preload" href="/fonts/your-font.woff2" as="font" type="font/woff2" crossOrigin="anonymous" /> */}
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
