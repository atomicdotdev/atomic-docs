import React, { type ComponentProps, type ReactNode } from "react";
import A from "@theme-original/MDXComponents/A";

type Props = ComponentProps<typeof A>;

/* Docusaurus marks every absolute link rel="noopener noreferrer", which hides
 * from atomic.dev that a visit came from the docs. Links to Atomic's own sites
 * keep noopener and drop noreferrer; links to every other site keep both. */
function ownSiteRel(href?: string): string | undefined {
  if (!href) return undefined;
  try {
    const { protocol, hostname } = new URL(href);
    const own = hostname === "atomic.dev" || hostname.endsWith(".atomic.dev");
    return /^https?:$/.test(protocol) && own ? "noopener" : undefined;
  } catch {
    return undefined;
  }
}

export default function MDXA(props: Props): ReactNode {
  const rel = props.rel ?? ownSiteRel(props.href);
  return <A {...props} {...(rel ? { rel } : {})} />;
}
