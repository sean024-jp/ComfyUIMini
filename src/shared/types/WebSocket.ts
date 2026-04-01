export interface ProgressMessage {
    value: number;
    max: number;
}

export interface PreviewMessage {
    mimetype: string;
    image: string;
}

export type TotalImagesMessage = number;

export interface OutputMediaItem {
    url: string;
    isVideo: boolean;
}

export type FinishGenerationMessage = Record<string, OutputMediaItem[]>;
