import React, {useEffect, useRef, useState} from 'react';
import {useCodeBlockContext} from '@docusaurus/theme-common/internal';
import Button from '@theme/CodeBlock/Buttons/Button';
import IconCopy from '@theme/Icon/Copy';
import IconSuccess from '@theme/Icon/Success';
import type {Props} from '@theme/CodeBlock/Buttons/CopyButton';
import {copyCode} from './copy';

export default function CopyButton({className}: Props) {
  const {metadata: {code}} = useCodeBlockContext();
  const [label, setLabel] = useState('Copy');
  const reset = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(reset.current), []);

  return (
    <Button type="button" className={className} title={label} aria-label={label}
      onClick={async event => {
        const copied = await copyCode(code, event.currentTarget);
        window.clearTimeout(reset.current);
        setLabel(copied ? 'Copied' : 'Selected for manual copy');
        reset.current = window.setTimeout(() => setLabel('Copy'), 2000);
      }}>
      {label === 'Copied' ? <IconSuccess width="18" height="18" aria-hidden="true"/> : <IconCopy width="18" height="18" aria-hidden="true"/>}
      <span aria-live="polite">{label}</span>
    </Button>
  );
}
