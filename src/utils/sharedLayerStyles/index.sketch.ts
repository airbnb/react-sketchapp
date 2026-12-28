import invariant from 'invariant';
import { fromSJSON } from '../../jsonUtils/sketchJson/fromSJSON';
import { FileFormat1 as FileFormat } from '@sketch-hq/sketch-file-format-ts';
import { SketchDocument } from '../../types';
import { generateID } from '../../jsonUtils/models';

class LayerStyles {
  _document: SketchDocument | null;

  constructor() {
    this._document = null;
  }

  setDocument(doc?: SketchDocument) {
    invariant(doc, 'Please provide a sketch document reference');

    this._document = doc;
    return this;
  }

  setStyles(styles: Array<any>) {
    invariant(this._document, 'Please provide a sketch document reference');

    this._document.documentData().layerStyles().setObjects(styles);

    return this;
  }

  addStyle(name: string, style: FileFormat.Style): string {
    const { _document } = this;
    invariant(_document, 'Please provide a sketch document reference');

    const nativeStyle = fromSJSON(style, '119');

    const container = _document.documentData().layerStyles();

    let sharedStyle: any;

    // Sketch < 50
    if (container.addSharedStyleWithName_firstInstance) {
      sharedStyle = container.addSharedStyleWithName_firstInstance(name, nativeStyle);
    } else {
      const allocator = MSSharedStyle.alloc();
      // Sketch 50, 51
      if (allocator.initWithName_firstInstance) {
        sharedStyle = allocator.initWithName_firstInstance(name, nativeStyle);
      } else {
        sharedStyle = allocator.initWithName_style(name, nativeStyle);
      }

      container.addSharedObject(sharedStyle);
    }

    sharedStyle.objectID = generateID(`sharedLayerStyle:${name}`, !!name);

    // NOTE: the returned object ID changes after being added to the store
    return String(sharedStyle.objectID());
  }
}

export const sharedLayerStyles = new LayerStyles();
