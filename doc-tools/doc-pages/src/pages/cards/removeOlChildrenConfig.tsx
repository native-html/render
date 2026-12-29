import { UIRenderHtmlCardProps } from '../../toolkit/toolkit-types';
import { removeElement } from 'domutils';
import { Element, isDomElement } from '@native-html/render';

const html = `
<ol>
  <li>One</li>
  <li>Two</li>
  <li>Three</li>
  <li>Four</li>
</ol>
`;

function onElement(element: Element) {
  // Remove the first two children of an ol tag.
  if (element.tagName === 'ol') {
    let i = 0;
    for (const child of element.children) {
      // Children might be text node or comments.
      // We don't want to count these.
      if (isDomElement(child) && i < 2) {
        removeElement(child);
        i++;
      }
    }
  }
}

const onElementSrc = `function onElement(element) {
  // Remove the first two children of an ol tag.
  if (element.tagName === 'ol') {
    let i = 0;
    for (const child of element.children) {
      // Children might be text node or comments.
      // We don't want to count these.
      if (isDomElement(child) && i < 2) {
        removeElement(child);
        i++;
      }
    }
  }
}`;

const removeOlChildrenConfig: UIRenderHtmlCardProps = {
  title: 'DOM Visitor to Remove First Two Children of an Ol tag',
  caption:
    'Usage of domVisitors.onElement to remove the first two children of ol tags thanks to "removeElement" from domutils. Note that "isDomElement" from @native-html/render is used to check if the child is a DOM element.',
  props: {
    source: { html },
    domVisitors: {
      onElement
    }
  },
  config: {
    importStatements: [
      {
        package: 'domutils',
        named: ['removeElement']
      },
      {
        package: '@native-html/render',
        named: ['isDomElement']
      }
    ],
    fnSrcMap: {
      onElement: onElementSrc
    }
  }
};

export default removeOlChildrenConfig;
