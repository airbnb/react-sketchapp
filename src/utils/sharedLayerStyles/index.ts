import { FileFormat1 as FileFormat } from '@sketch-hq/sketch-file-format-ts';
import { SketchDocument } from '../../types';
import { generateID } from '../../jsonUtils/models';

class LayerStyles {
  setDocument(_doc?: SketchDocument) {
    return this;
  }

  setStyles(_styles: Array<any>) {
    return this;
  }

  addStyle(name: string, _style: FileFormat.Style): string {
    return generateID(`sharedLayerStyle:${name}`, !!name);
  }
}

export const sharedLayerStyles = new LayerStyles();
