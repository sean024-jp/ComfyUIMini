export interface HistoryResponse {
    [promptId: string]: {
        outputs: {
            [nodeId: string]: {
                images?: MediaInfo[];
                gifs?: MediaInfo[];
            };
        };
    };
}

export interface MediaInfo {
    filename: string;
    subfolder: string;
    type: 'output' | 'input' | 'temp';
}
