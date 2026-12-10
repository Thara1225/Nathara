import asyncio
import io
import logging
import os
from contextlib import asynccontextmanager
from pathlib import Path
from urllib.parse import urlparse

import httpx
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.responses import Response
from PIL import Image, ImageOps, UnidentifiedImageError

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("nathara-tryon")

BACKEND_DIR = Path(__file__).resolve().parent
WEIGHTS_DIR = Path(os.environ.get("TRYON_WEIGHTS_DIR", BACKEND_DIR / "weights"))
MAX_IMAGE_BYTES = 10 * 1024 * 1024
MAX_IMAGE_PIXELS = 20_000_000
PRODUCT_IMAGE_HOSTS = {"images.pexels.com"}
PRODUCT_IMAGE_HOSTS.update(
    host.strip().lower().rstrip(".")
    for host in os.environ.get("TRYON_PRODUCT_IMAGE_HOSTS", "").split(",")
    if host.strip()
)
PIPELINE_LOCK = asyncio.Lock()
INFERENCE_LOCK = asyncio.Lock()


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.pipeline = None
    yield


app = FastAPI(title="Nathara Virtual Try-On", lifespan=lifespan)


def decode_image(data: bytes, field_name: str) -> Image.Image:
    try:
        with Image.open(io.BytesIO(data)) as source:
            if source.width * source.height > MAX_IMAGE_PIXELS:
                raise HTTPException(status_code=413, detail=f"{field_name} image dimensions are too large.")
            image = ImageOps.exif_transpose(source)
            image.load()
            return image.convert("RGB")
    except HTTPException:
        raise
    except (UnidentifiedImageError, OSError, Image.DecompressionBombError) as error:
        raise HTTPException(status_code=400, detail=f"{field_name} must be a valid image.") from error


async def read_upload(upload: UploadFile) -> Image.Image:
    data = await upload.read(MAX_IMAGE_BYTES + 1)
    if len(data) > MAX_IMAGE_BYTES:
        raise HTTPException(status_code=413, detail="Please upload an image smaller than 10 MB.")
    return decode_image(data, "Person")


async def read_garment_image(garment_url: str) -> Image.Image:
    try:
        parsed = urlparse(garment_url)
        port = parsed.port
    except ValueError as error:
        raise HTTPException(status_code=400, detail="The product image URL is invalid.") from error
    host = (parsed.hostname or "").lower().rstrip(".")
    if (
        parsed.scheme != "https"
        or host not in PRODUCT_IMAGE_HOSTS
        or port not in (None, 443)
        or parsed.username is not None
        or parsed.password is not None
    ):
        raise HTTPException(status_code=400, detail="The product image URL is not allowed.")

    try:
        async with httpx.AsyncClient(timeout=20, follow_redirects=False) as client:
            async with client.stream("GET", garment_url) as response:
                if response.status_code != 200 or not response.headers.get("content-type", "").startswith("image/"):
                    raise HTTPException(status_code=400, detail="The product image could not be loaded.")
                content_length = response.headers.get("content-length")
                if content_length:
                    try:
                        if int(content_length) > MAX_IMAGE_BYTES:
                            raise HTTPException(status_code=413, detail="The product image is too large.")
                    except ValueError as error:
                        raise HTTPException(status_code=502, detail="The product image response was invalid.") from error
                data = bytearray()
                async for chunk in response.aiter_bytes():
                    data.extend(chunk)
                    if len(data) > MAX_IMAGE_BYTES:
                        raise HTTPException(status_code=413, detail="The product image is too large.")
    except httpx.RequestError as error:
        raise HTTPException(status_code=502, detail="Could not retrieve the product image.") from error

    return decode_image(bytes(data), "Product")


async def get_pipeline():
    if app.state.pipeline is not None:
        return app.state.pipeline

    async with PIPELINE_LOCK:
        if app.state.pipeline is not None:
            return app.state.pipeline
        if not WEIGHTS_DIR.is_dir():
            raise HTTPException(
                status_code=503,
                detail="Try-on model weights are missing. Run backend/setup.sh to install the model.",
            )

        try:
            import torch
            from fashn_vton import TryOnPipeline
        except ImportError as error:
            raise HTTPException(
                status_code=503,
                detail="The try-on model is not installed. Run backend/setup.sh to install it.",
            ) from error

        device = os.environ.get("TRYON_DEVICE")
        if not device:
            if torch.cuda.is_available():
                device = "cuda"
            elif getattr(torch.backends, "mps", None) and torch.backends.mps.is_available():
                device = "mps"
        try:
            app.state.pipeline = await asyncio.to_thread(
                TryOnPipeline,
                weights_dir=str(WEIGHTS_DIR),
                device=device or None,
            )
        except FileNotFoundError as error:
            raise HTTPException(status_code=503, detail=str(error)) from error

    return app.state.pipeline


@app.get("/api/try-on/health")
async def health():
    return {"model": "FASHN VTON 1.5", "ready": app.state.pipeline is not None}


@app.post("/api/try-on")
async def try_on(person_image: UploadFile = File(...), garment_url: str = Form(...)):
    person = await read_upload(person_image)
    garment = await read_garment_image(garment_url)

    async with INFERENCE_LOCK:
        pipeline = await get_pipeline()
        result = await asyncio.to_thread(
            pipeline,
            person,
            garment,
            category="one-pieces",
            garment_photo_type="model",
            num_samples=1,
            num_timesteps=20,
            segmentation_free=True,
        )

    if not result.images:
        raise HTTPException(status_code=500, detail="The try-on model returned no image.")

    output = io.BytesIO()
    result.images[0].save(output, format="JPEG", quality=90)
    return Response(
        content=output.getvalue(),
        media_type="image/jpeg",
        headers={"Cache-Control": "no-store", "X-Content-Type-Options": "nosniff"},
    )
