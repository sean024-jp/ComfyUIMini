#!/bin/bash
set -e

# Link network volume for model/output persistence
if [ -d "/runpod-volume" ]; then
    echo "Network volume detected at /runpod-volume"

    # Models
    if [ -d "/runpod-volume/models" ]; then
        rm -rf /opt/ComfyUI/models
        ln -s /runpod-volume/models /opt/ComfyUI/models
        echo "Linked models from network volume"
    else
        echo "No models directory in network volume, using default"
    fi

    # Output
    mkdir -p /runpod-volume/output
    rm -rf /opt/ComfyUI/output
    ln -s /runpod-volume/output /opt/ComfyUI/output
    echo "Linked output to network volume"
fi

# Warn about default password
if [ "$AUTH_PASSWORD" = "changeme" ]; then
    echo "WARNING: Using default password 'changeme'. Set AUTH_PASSWORD env var for security."
fi

# Start ComfyUI in background
echo "Starting ComfyUI..."
cd /opt/ComfyUI
python main.py --listen 127.0.0.1 --port 8188 &
COMFYUI_PID=$!

# Wait for ComfyUI to be ready
echo "Waiting for ComfyUI to start..."
for i in $(seq 1 60); do
    if curl -s http://127.0.0.1:8188/system_stats > /dev/null 2>&1; then
        echo "ComfyUI is ready"
        break
    fi
    if ! kill -0 $COMFYUI_PID 2>/dev/null; then
        echo "ERROR: ComfyUI process exited unexpectedly"
        exit 1
    fi
    sleep 1
done

if ! curl -s http://127.0.0.1:8188/system_stats > /dev/null 2>&1; then
    echo "ERROR: ComfyUI failed to start within 60 seconds"
    exit 1
fi

# Start ComfyUIMini in foreground
echo "Starting ComfyUIMini..."
cd /opt/ComfyUIMini
exec npm start
