export type SketchStage = {
  background: string;
  hideCursor?: boolean;
};

export type SketchModule = {
  stage: SketchStage;
  createSketch: () => object[];
};

const sketchUid = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function loadSketch(uid: string): Promise<SketchModule> {
  if (!sketchUid.test(uid)) {
    return Promise.reject(new Error(`Unknown sketch: ${uid}`));
  }

  return import(`../../content/posts/${uid}/sketch`).then((mod) => {
    const sketch = mod as Partial<SketchModule>;
    if (
      typeof sketch.createSketch !== 'function' ||
      typeof sketch.stage?.background !== 'string'
    ) {
      throw new Error(`Sketch ${uid} must export stage and createSketch`);
    }

    return sketch as SketchModule;
  });
}
