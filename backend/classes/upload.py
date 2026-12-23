import uuid
import os
import boto3
import mimetypes
import io

from PIL import Image, ImageOps
import pillow_heif
import magic

# Register HEIF (HEIC) opener for PIL
pillow_heif.register_heif_opener()

# Set up S3 client
s3 = boto3.client(
    "s3",
    aws_access_key_id=os.getenv("AWS_ACCESS_KEY_ID"),
    aws_secret_access_key=os.getenv("AWS_SECRET_ACCESS_KEY"),
    region_name=os.getenv("AWS_REGION"),
)
BUCKET_NAME = os.getenv("S3_BUCKET_NAME")


def detect_mime_type(file_bytes):
    mime = magic.from_buffer(file_bytes, mime=True)

    # Explicit HEIC signature detection (for fallback accuracy)
    if b'ftypheic' in file_bytes[:32] or b'ftypheix' in file_bytes[:32] or b'ftyphevc' in file_bytes[:32]:
        return 'image/heic'

    # Handle JPEG mislabeling
    if mime == 'application/octet-stream' and file_bytes[:2] == b'\xff\xd8':
        return 'image/jpeg'

    return mime


def get_extension_from_mime(mime):
    ext = mimetypes.guess_extension(mime)
    if ext is None:
        if mime == "image/jpeg":
            ext = ".jpg"
        elif mime == "image/png":
            ext = ".png"
        else:
            ext = ".heic"
    return ext


def resize_image(image, max_size=(1024, 1024), quality=85):
    """
    Resize image to fit within max_size (width, height),
    maintaining aspect ratio, and compress quality.
    """
    image.thumbnail(max_size, Image.LANCZOS)
    return image, quality


def convert_heic_to_jpeg_and_resize(heic_bytes):
    image = Image.open(io.BytesIO(heic_bytes))
    image = ImageOps.exif_transpose(image)  # Fix orientation

    if image.mode in ("RGBA", "LA") or (image.mode == "P" and "transparency" in image.info):
        image = image.convert("RGB")

    image, quality = resize_image(image)

    jpeg_io = io.BytesIO()
    image.save(jpeg_io, format="JPEG", quality=quality, optimize=True)
    jpeg_io.seek(0)
    return jpeg_io


def convert_to_jpeg_and_resize(file_bytes):
    image = Image.open(io.BytesIO(file_bytes))
    image = ImageOps.exif_transpose(image)  # Fix orientation

    if image.mode in ("RGBA", "LA") or (image.mode == "P" and "transparency" in image.info):
        image = image.convert("RGB")

    image, quality = resize_image(image)

    jpeg_io = io.BytesIO()
    image.save(jpeg_io, format="JPEG", quality=quality, optimize=True)
    jpeg_io.seek(0)
    return jpeg_io


def upload_image(image_file):
    image_bytes = image_file.read()
    image_file.seek(0)

    mime_type = detect_mime_type(image_bytes)

    try:
        if mime_type in ["image/heic", "image/heif"]:
            jpeg_io = convert_heic_to_jpeg_and_resize(image_bytes)
            filename = f"uploads/{uuid.uuid4()}.jpg"
            s3.upload_fileobj(
                jpeg_io,
                BUCKET_NAME,
                filename,
                ExtraArgs={'ContentType': 'image/jpeg'}
            )

        elif mime_type in ['image/jpeg', 'image/png']:
            jpeg_io = convert_to_jpeg_and_resize(image_bytes)
            filename = f"uploads/{uuid.uuid4()}.jpg"
            s3.upload_fileobj(
                jpeg_io,
                BUCKET_NAME,
                filename,
                ExtraArgs={'ContentType': 'image/jpeg'}
            )

        else:
            ext = get_extension_from_mime(mime_type)
            filename = f"uploads/{uuid.uuid4()}{ext}"
            image_file.seek(0)  # reset before upload
            s3.upload_fileobj(
                image_file,
                BUCKET_NAME,
                filename,
                ExtraArgs={'ContentType': mime_type}
            )

        return f"https://{BUCKET_NAME}.s3.amazonaws.com/{filename}"

    except Exception as e:
        raise ValueError(f"Image upload failed: {e}")
