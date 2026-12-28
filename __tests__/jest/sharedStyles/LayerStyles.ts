import * as React from 'react';
import { LayerStyles } from '../../../src/sharedStyles/LayerStyles';
import { renderToJSON } from '../../../src/renderToJSON';
import { View } from '../../../src/components/View';

jest.mock('../../../src/utils/getSketchVersion', () => ({
  getSketchVersion: jest.fn(() => 'NodeJS'),
}));

const red = { backgroundColor: 'red', borderWidth: 1, borderColor: 'blue' };

// Views don't measure text, so no native bridge is needed
const bridge = {} as any;

const render = (props: any) => renderToJSON(bridge)(React.createElement(View, props)) as any;

beforeEach(() => {
  LayerStyles.create({ Red: red }, { clearExistingStyles: true, document: {} as any });
});

it('registers a shared style', () => {
  const [sharedStyle] = LayerStyles.toJSON();

  expect(sharedStyle.name).toBe('Red');
  expect(sharedStyle.value.fills).toHaveLength(1);
  expect(sharedStyle.value.borders).toHaveLength(1);
  expect(LayerStyles.get('Red')).toBeDefined();
});

it('links a matching View, ignoring layout styles', () => {
  const layer = render({ style: [{ width: 10, height: 10 }, red] });

  expect(layer.layers[0].sharedStyleID).toBe(LayerStyles.toJSON()[0].do_objectID);
});

it('does not link a View with a different style', () => {
  const layer = render({ style: { ...red, backgroundColor: 'green' } });

  expect(layer.layers[0].sharedStyleID).toBeUndefined();
});
