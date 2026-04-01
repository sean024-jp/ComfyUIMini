import getHistory from "../getHistory";

export interface OutputMedia {
    url: string;
    isVideo: boolean;
}

async function getOutputImages(promptId: string) {
    function generateProxiedUrl(filename: string, subfolder: string, folderType: string) {
        const params = new URLSearchParams({ filename, subfolder, type: folderType });
        return `/comfyui/image?${params.toString()}`;
    }

    const outputMedia: Record<string, OutputMedia[]> = {};

    const history = await getHistory(promptId);

    const historyOutputs = history[promptId].outputs;

    for (const nodeId in historyOutputs) {
        const nodeOutput = historyOutputs[nodeId];

        if (nodeOutput.images) {
            const mediaItems = nodeOutput.images.map((image) => ({
                url: generateProxiedUrl(image.filename, image.subfolder, image.type),
                isVideo: false,
            }));
            outputMedia[nodeId] = (outputMedia[nodeId] || []).concat(mediaItems);
        }

        if (nodeOutput.gifs) {
            const mediaItems = nodeOutput.gifs.map((gif) => ({
                url: generateProxiedUrl(gif.filename, gif.subfolder, gif.type),
                isVideo: isVideoFile(gif.filename),
            }));
            outputMedia[nodeId] = (outputMedia[nodeId] || []).concat(mediaItems);
        }
    }

    return outputMedia;
}

function isVideoFile(filename: string): boolean {
    const videoExtensions = ['.mp4', '.webm', '.gif', '.avi', '.mov'];
    const ext = filename.toLowerCase().slice(filename.lastIndexOf('.'));
    return videoExtensions.includes(ext);
}

export default getOutputImages;
