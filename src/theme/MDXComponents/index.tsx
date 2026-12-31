import React, {type ComponentProps} from 'react';
import MDXComponents from '@theme-original/MDXComponents';
import MDXA from '@theme/MDXComponents/A';
import {SequenceDiagram} from '@site/src/components/SequenceDiagram';

// Docusaurus suppresses referrers on external links. For the main site,
// send just the docs origin, even on pages with a search query.
function Anchor(props: ComponentProps<typeof MDXA>) {
  if (props.href && /^https:\/\/(?:www\.)?atomic\.dev(?:[/?#]|$)/i.test(props.href)) {
    return <MDXA {...props} rel="noopener" referrerPolicy="strict-origin" />;
  }
  return <MDXA {...props} />;
}

function Table(props: ComponentProps<'table'>) {
  return (
    <div className="docs-table">
      <table {...props} />
    </div>
  );
}

export default {...MDXComponents, a: Anchor, table: Table, SequenceDiagram};
