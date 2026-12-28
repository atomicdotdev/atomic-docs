import React from 'react';
import {PageMetadata} from '@docusaurus/theme-common';
import {useDoc} from '@docusaurus/plugin-content-docs/client';

// The CDN caches PNGs as immutable. Change the URL when the card copy changes.
function cardVersion(copy: string) {
  let version = 0;
  for (const char of copy) {
    version = (Math.imul(version, 31) + char.charCodeAt(0)) >>> 0;
  }
  return version.toString(36);
}

export default function DocItemMetadata() {
  const {metadata, frontMatter, assets} = useDoc();
  const {id, description} = metadata;
  const title = id.startsWith('commands/') && /^[a-z]+(?: [a-z]+)*$/.test(metadata.title)
    ? `atomic ${metadata.title}`
    : metadata.title;
  const customImage = assets.image ?? frontMatter.image;
  const version = cardVersion(`v1|${title}|${description}`);
  const image = customImage ?? `/assets/og/${id}.${version}.png`;

  return (
    <PageMetadata title={title} description={description} keywords={frontMatter.keywords} image={image}>
      <meta property="og:type" content="article" />
      <meta property="og:site_name" content="Atomic Docs" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      {!customImage && <meta property="og:image:type" content="image/png" />}
      {!customImage && <meta property="og:image:width" content="1200" />}
      {!customImage && <meta property="og:image:height" content="630" />}
      {!customImage && <meta property="og:image:alt" content={`${title} · Atomic Docs`} />}
      {!customImage && <meta name="twitter:image:alt" content={`${title} · Atomic Docs`} />}
    </PageMetadata>
  );
}
