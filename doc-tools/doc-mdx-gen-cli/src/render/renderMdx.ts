import fs from 'fs/promises';
import type { ReactElement } from 'react';
import path from 'path';
import MDXDocument, { MDXDocMetadata } from './components/MDXDocument';
import { createElement } from './createElement';
import MDXRenderer from './MDXRenderer';
import { LegacyRoot } from 'react-reconciler/constants';

// renders the component
async function renderMdx(
  element: ReactElement<any>,
  metadata: MDXDocMetadata,
  filePath: string
) {
  const container = createElement(
    'ROOT',
    metadata,
    undefined as any
  ) as MDXDocument;

  let uncaughtError: unknown;
  const node = MDXRenderer.createContainer(
    container,
    LegacyRoot,
    null,
    false,
    null,
    '',
    (error) => {
      uncaughtError = error;
    },
    (error) => console.error(error),
    (error) => console.error(error),
    () => {},
    null
  );

  try {
    await new Promise<void>((resolve) => {
      MDXRenderer.updateContainer(element, node, null, resolve);
    });
    if (uncaughtError) {
      throw uncaughtError;
    }
    await fs.writeFile(filePath, container.toMdx());
  } catch (e) {
    console.error(
      `An error occurred while generating the document at ${path.resolve(
        filePath
      )}.`
    );
    throw e;
  }
  console.log(`✨ MDX document generated at ${path.resolve(filePath)}.`);
}

export default renderMdx;
