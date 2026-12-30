import React from 'react';
import {
  ImageErrorEventData,
  ImageProps,
  NativeSyntheticEvent
} from 'react-native';
import { render } from '@testing-library/react-native';
import IMGElementContentSuccess from '../IMGElementContentSuccess';
import { IMGElementStateSuccess } from '../img-types';

function renderWithNativeError(nativeError: string) {
  const onError = jest.fn();
  const props: IMGElementStateSuccess = {
    type: 'success',
    source: { uri: 'https://img.com/1x1' },
    dimensions: { width: 100, height: 100 },
    containerStyle: {},
    imageStyle: {},
    onError
  };
  const { getByTestId } = render(<IMGElementContentSuccess {...props} />);
  const image = getByTestId('image-success');
  (image.props.onError as Required<ImageProps>['onError']).call(null, {
    nativeEvent: { error: nativeError }
  } as NativeSyntheticEvent<ImageErrorEventData>);
  return onError;
}

describe('IMGElementContentSuccess', () => {
  it('should pass an Error with the native message to onError', () => {
    const onError = renderWithNativeError('boom');
    expect(onError).toHaveBeenCalledTimes(1);
    const error = onError.mock.calls[0][0];
    expect(error).toBeInstanceOf(Error);
    expect(error.message).toBe('boom');
  });
  it('should pass an Error with an empty message when the native message is empty', () => {
    const onError = renderWithNativeError('');
    expect(onError).toHaveBeenCalledTimes(1);
    const error = onError.mock.calls[0][0];
    expect(error).toBeInstanceOf(Error);
    expect(error.message).toBe('');
  });
});
