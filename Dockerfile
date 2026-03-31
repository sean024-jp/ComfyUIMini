FROM runpod/pytorch:2.1.0-py3.10-cuda11.8.0-devel-ubuntu22.04

# Install Node.js 20
RUN curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && \
    apt-get install -y nodejs && \
    rm -rf /var/lib/apt/lists/*

# Install ComfyUI
RUN git clone https://github.com/comfyanonymous/ComfyUI.git /opt/ComfyUI
WORKDIR /opt/ComfyUI
RUN pip install --no-cache-dir -r requirements.txt

# Install ComfyUIMini dependencies
WORKDIR /opt/ComfyUIMini
COPY package.json package-lock.json ./
RUN npm ci

# Copy ComfyUIMini source and build
COPY . .
RUN npm run build
RUN cp config/default.example.json config/default.json

# Startup script
COPY docker/start.sh /start.sh
RUN chmod +x /start.sh

EXPOSE 3000

ENV AUTH_ENABLED=true \
    AUTH_USERNAME=admin \
    AUTH_PASSWORD=changeme \
    OUTPUT_DIR=/opt/ComfyUI/output

CMD ["/start.sh"]
