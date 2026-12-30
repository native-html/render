import React from 'react';
import { useWindowDimensions } from 'react-native';
import {
  RenderHTMLConfigProvider,
  RenderHTMLSource,
  TRenderEngineProvider
} from '@native-html/render-previous';

// App.js configures only the workspace copy of render. This copy needs its
// own RenderHTMLConfigProvider, with the same renderers as App.js.
const renderers = {};

export default function ProfilePrevious({
  running,
  html,
  ignoredDomTags,
  ...otherProps
}) {
  const { width } = useWindowDimensions();

  if (!html || !running) {
    return null;
  }

  const content = (
    <RenderHTMLConfigProvider renderers={renderers}>
      <RenderHTMLSource
        contentWidth={width}
        source={{ html }}
        {...otherProps}
      />
    </RenderHTMLConfigProvider>
  );

  // If ignoredDomTags is provided, wrap in a TRenderEngineProvider
  if (ignoredDomTags) {
    return (
      <TRenderEngineProvider ignoredDomTags={ignoredDomTags}>
        {content}
      </TRenderEngineProvider>
    );
  }

  return content;
}
