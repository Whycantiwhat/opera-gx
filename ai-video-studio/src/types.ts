export type Easing = 'linear';

export type Animation = {
  id: string;
  property: 'opacity' | 'x' | 'y' | 'scale' | 'rotate';
  from: number;
  to: number;
  easing?: Easing;
};

export type LayerType = 'text' | 'image' | 'video' | 'shape' | 'audio';

export type BaseLayer = {
  id: string;
  name: string;
  type: LayerType;
  start: number; // seconds
  duration: number; // seconds
  animations?: Animation[];
  visible?: boolean;
};

export type TextLayer = BaseLayer & {
  type: 'text';
  props: {
    text: string;
    color: string;
    fontSize: number; // px
    x: number; // 0..1 normalized
    y: number; // 0..1 normalized
    align?: 'left' | 'center' | 'right';
    weight?: number;
  };
};

export type ImageLayer = BaseLayer & {
  type: 'image';
  props: {
    src: string;
    x: number; // 0..1
    y: number; // 0..1
    width: number; // normalized width 0..1
    height: number; // normalized height 0..1
  };
};

export type VideoLayer = BaseLayer & {
  type: 'video';
  props: {
    src: string;
    x: number;
    y: number;
    width: number;
    height: number;
    volume?: number; // 0..1
  };
};

export type ShapeLayer = BaseLayer & {
  type: 'shape';
  props: {
    shape: 'rect' | 'circle';
    color: string;
    x: number;
    y: number;
    width: number;
    height: number;
  };
};

export type AudioLayer = BaseLayer & {
  type: 'audio';
  props: {
    src: string;
    volume?: number;
  };
};

export type Layer = TextLayer | ImageLayer | VideoLayer | ShapeLayer | AudioLayer;

export type Timeline = {
  width: number; // px
  height: number; // px
  duration: number; // seconds
  backgroundColor?: string;
  layers: Layer[];
};

export type Asset = {
  id: string;
  name: string;
  type: 'image' | 'video' | 'audio';
  url: string;
};
