import React from 'react';
import clsx from 'clsx';
import {useCodeBlockContext} from '@docusaurus/theme-common/internal';
import Container from '@theme/CodeBlock/Container';
import Content from '@theme/CodeBlock/Content';
import Title from '@theme/CodeBlock/Title';
import CopyButton from '@theme/CodeBlock/Buttons/CopyButton';
import WordWrapButton from '@theme/CodeBlock/Buttons/WordWrapButton';
import type {Props} from '@theme/CodeBlock/Layout';

const languages: Record<string, string> = {
  bash: 'Terminal', sh: 'Terminal', shell: 'Terminal', console: 'Terminal',
  powershell: 'PowerShell', ts: 'TypeScript', js: 'JavaScript',
  text: 'Text', plain: 'Text', plaintext: 'Text', txt: 'Text', '': 'Text',
};

export default function CodeBlockLayout({className}: Props) {
  const {metadata} = useCodeBlockContext();
  return (
    <Container as="div" className={clsx(className, metadata.className)}>
      <div className="docs-code-header">
        <span><Title>{metadata.title || languages[metadata.language] || metadata.language}</Title></span>
        <WordWrapButton />
        <CopyButton />
      </div>
      <Content />
    </Container>
  );
}
