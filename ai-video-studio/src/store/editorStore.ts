import { create } from 'zustand';
import { produce } from 'immer';
import type { Timeline, Layer, TextLayer, Asset } from '../types';

function generateId(prefix: string = 'id'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export type EditorState = {
  timeline: Timeline;
  currentTime: number; // seconds
  isPlaying: boolean;
  playbackRate: number;
  zoom: number; // timeline zoom scalar
  selectedLayerId?: string;
  showCode: boolean;
  assets: Asset[];
  scriptCode: string;

  // actions
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  seek: (time: number) => void;
  setZoom: (zoom: number) => void;
  addTextLayer: () => void;
  addAsset: (file: File) => Promise<Asset>;
  addImageLayerFromAsset: (assetId: string) => void;
  setShowCode: (show: boolean) => void;
  setScriptCode: (code: string) => void;
  applyScriptCode: () => void;
  generateFromPrompt: (prompt: string) => void;
};

const initialTimeline: Timeline = {
  width: 1280,
  height: 720,
  duration: 8,
  backgroundColor: '#0b0d12',
  layers: [
    {
      id: generateId('text'),
      name: 'Title',
      type: 'text',
      start: 0,
      duration: 4,
      props: {
        text: 'AI Video Studio',
        color: '#ffffff',
        fontSize: 64,
        x: 0.5,
        y: 0.35,
        align: 'center',
        weight: 700,
      },
      animations: [
        { id: generateId('anim'), property: 'opacity', from: 0, to: 1 },
        { id: generateId('anim'), property: 'y', from: 0.25, to: 0.35 },
      ],
    } as TextLayer,
  ],
};

const defaultScript = JSON.stringify(
  {
    width: 1280,
    height: 720,
    duration: 8,
    backgroundColor: '#0b0d12',
    layers: [
      {
        type: 'text',
        name: 'Title',
        start: 0,
        duration: 4,
        props: {
          text: 'AI Video Studio',
          color: '#ffffff',
          fontSize: 64,
          x: 0.5,
          y: 0.35,
          align: 'center',
          weight: 700,
        },
        animations: [
          { property: 'opacity', from: 0, to: 1 },
          { property: 'y', from: 0.25, to: 0.35 },
        ],
      },
    ],
  },
  null,
  2,
);

export const useEditorStore = create<EditorState>()((set) => ({
  timeline: initialTimeline,
  currentTime: 0,
  isPlaying: false,
  playbackRate: 1,
  zoom: 1,
  selectedLayerId: undefined,
  showCode: true,
  assets: [],
  scriptCode: defaultScript,

  play: () => set({ isPlaying: true }),
  pause: () => set({ isPlaying: false }),
  togglePlay: () => set((s) => ({ isPlaying: !s.isPlaying })),
  seek: (time: number) =>
    set(
      produce<EditorState>((draft) => {
        draft.currentTime = clamp(time, 0, draft.timeline.duration);
      }),
    ),
  setZoom: (zoom: number) => set({ zoom }),

  addTextLayer: () =>
    set(
      produce<EditorState>((draft) => {
        const newLayer: TextLayer = {
          id: generateId('text'),
          name: 'New Text',
          type: 'text',
          start: clamp(draft.currentTime, 0, Math.max(0, draft.timeline.duration - 2)),
          duration: 3,
          props: {
            text: 'Edit me',
            color: '#ffffff',
            fontSize: 48,
            x: 0.5,
            y: 0.5,
            align: 'center',
            weight: 600,
          },
        };
        draft.timeline.layers.push(newLayer);
      }),
    ),

  addAsset: async (file: File) => {
    const url = URL.createObjectURL(file);
    const asset: Asset = {
      id: generateId('asset'),
      name: file.name,
      type: file.type.startsWith('video') ? 'video' : file.type.startsWith('audio') ? 'audio' : 'image',
      url,
    };
    set(
      produce<EditorState>((draft) => {
        draft.assets.push(asset);
      }),
    );
    return asset;
  },

  addImageLayerFromAsset: (assetId: string) =>
    set(
      produce<EditorState>((draft) => {
        const asset = draft.assets.find((a) => a.id === assetId);
        if (!asset) return;
        const id = generateId('image');
        draft.timeline.layers.push({
          id,
          name: asset.name,
          type: 'image',
          start: clamp(draft.currentTime, 0, Math.max(0, draft.timeline.duration - 3)),
          duration: 3,
          props: { src: asset.url, x: 0.5, y: 0.5, width: 0.5, height: 0.5 },
        });
      }),
    ),

  setShowCode: (show: boolean) => set({ showCode: show }),
  setScriptCode: (code: string) => set({ scriptCode: code }),

  applyScriptCode: () =>
    set(
      produce<EditorState>((draft) => {
        try {
          const parsed = JSON.parse(draft.scriptCode);
          const normalizedLayers: Layer[] = (parsed.layers || []).map((l: any) => ({
            id: generateId(l.type || 'layer'),
            name: l.name || `${l.type} layer`,
            type: l.type,
            start: l.start ?? 0,
            duration: l.duration ?? 3,
            props: l.props || {},
            animations: (l.animations || []).map((a: any) => ({
              id: generateId('anim'),
              property: a.property,
              from: a.from,
              to: a.to,
              easing: a.easing || 'linear',
            })),
          }));

          draft.timeline = {
            width: parsed.width || 1280,
            height: parsed.height || 720,
            duration: parsed.duration || 8,
            backgroundColor: parsed.backgroundColor || '#000000',
            layers: normalizedLayers,
          };
        } catch (e) {
          console.error('Failed to parse script', e);
        }
      }),
    ),

  generateFromPrompt: (prompt: string) =>
    set(
      produce<EditorState>((draft) => {
        const title = (prompt || 'AI Video').slice(0, 50);
        const script = {
          width: 1280,
          height: 720,
          duration: 10,
          backgroundColor: '#0b0d12',
          layers: [
            {
              type: 'text',
              name: 'Title',
              start: 0,
              duration: 4,
              props: {
                text: title,
                color: '#ffffff',
                fontSize: 64,
                x: 0.5,
                y: 0.35,
                align: 'center',
                weight: 700,
              },
              animations: [
                { property: 'opacity', from: 0, to: 1 },
                { property: 'y', from: 0.3, to: 0.35 },
              ],
            },
            {
              type: 'text',
              name: 'Subtitle',
              start: 2,
              duration: 6,
              props: {
                text: 'Generated by AI Video Studio',
                color: '#a5b4fc',
                fontSize: 32,
                x: 0.5,
                y: 0.55,
                align: 'center',
                weight: 500,
              },
              animations: [
                { property: 'opacity', from: 0, to: 1 },
              ],
            },
          ],
        };
        draft.scriptCode = JSON.stringify(script, null, 2);
      }),
    ),
}));
