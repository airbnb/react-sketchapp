import { FileFormat1 as FileFormat } from '@sketch-hq/sketch-file-format-ts';
import { SketchDocumentData, SketchDocument, WrappedSketchDocument, ViewStyle } from '../types';
import { getSketchVersion } from '../utils/getSketchVersion';
import { hashStyle } from '../utils/hashStyle';
import { getDocument } from '../utils/getDocument';
import { sharedLayerStyles } from '../utils/sharedLayerStyles';
import { makeShapeGroup } from '../jsonUtils/shapeLayers';
import { createBorders } from '../jsonUtils/borders';
import { makeRect } from '../jsonUtils/models';
import { StyleSheet } from '../stylesheet';
import { pick } from '../utils/pick';
import { LAYER_STYLES } from '../utils/constants';

type RegisteredStyle = {
  cssStyle: ViewStyle;
  name: string;
  sketchStyle: FileFormat.Style;
  sharedObjectID: FileFormat.Uuid;
};

type StyleHash = { [key: string]: RegisteredStyle };

type Options = {
  clearExistingStyles?: boolean;
  document?: SketchDocumentData | SketchDocument | WrappedSketchDocument;
};

let _styles: StyleHash = {};
let _byName: { [key: string]: string } = {};

// accepts StyleSheet ids, arrays and shorthand properties
const getLayerStyle = (style: any): ViewStyle =>
  pick((StyleSheet.flatten(style) || {}) as any, LAYER_STYLES) as ViewStyle;

const makeLayerStyle = (style: ViewStyle): FileFormat.Style => {
  const frame = makeRect(0, 0, 0, 0);
  const content = makeShapeGroup(frame, [], style);
  createBorders(content, { left: 0, right: 0, top: 0, bottom: 0, width: 0, height: 0 }, style);
  return content.style as FileFormat.Style;
};

export const LayerStyles = {
  registerStyle(name: string, style: ViewStyle) {
    const safeStyle = getLayerStyle(style);
    const hash = hashStyle(safeStyle);
    const sketchStyle = makeLayerStyle(safeStyle);
    const sharedObjectID = sharedLayerStyles.addStyle(name, sketchStyle);

    _byName[name] = hash;

    _styles[hash] = {
      cssStyle: safeStyle,
      name,
      sketchStyle,
      sharedObjectID,
    };
  },

  create(styles: { [key: string]: ViewStyle }, options: Options = {}): StyleHash {
    const { clearExistingStyles, document } = options;

    const doc = getDocument(document);

    const sketchVersion = getSketchVersion();

    if (sketchVersion !== 'NodeJS' && sketchVersion < 50) {
      if (doc) {
        doc.showMessage('💎 Requires Sketch 50+ 💎');
      }
      return {};
    }

    sharedLayerStyles.setDocument(doc);

    if (clearExistingStyles) {
      _styles = {};
      _byName = {};
      sharedLayerStyles.setStyles([]);
    }

    Object.keys(styles).forEach((name) => this.registerStyle(name, styles[name]));

    return _styles;
  },

  resolve(style?: ViewStyle): RegisteredStyle | undefined {
    if (!style) {
      return undefined;
    }

    return _styles[hashStyle(getLayerStyle(style))];
  },

  get(name: string): ViewStyle | undefined {
    const style = _styles[_byName[name]];

    return style ? style.cssStyle : undefined;
  },

  clear(): void {
    _styles = {};
    _byName = {};
    sharedLayerStyles.setStyles([]);
  },

  toJSON(): FileFormat.SharedStyle[] {
    return Object.keys(_styles).map((k) => ({
      _class: 'sharedStyle',
      do_objectID: _styles[k].sharedObjectID,
      name: _styles[k].name,
      value: _styles[k].sketchStyle,
    }));
  },

  styles() {
    return _styles;
  },
};
