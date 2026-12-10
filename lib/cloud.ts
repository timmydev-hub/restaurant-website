import { v2 as cloudinaryClient } from 'cloudinary';
import { Readable } from 'stream';

cloudinaryClient.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function uploadImage(
  buffer: Buffer,
  folder: string = 'restaurant'
): Promise<{ url: string; publicId: string }> {
  return new Promise((resolve, reject) => {
    const upload = cloudinaryClient.uploader.upload_stream(
      { folder, resource_type: 'image' },
      (error, result) => {
        if (error || !result) return reject(error || new Error('Upload failed'));
        resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );
    Readable.from(buffer).pipe(upload);
  });
}

export async function deleteImage(publicIdOrUrl: string): Promise<void> {
  let publicId = publicIdOrUrl;
  if (publicIdOrUrl.startsWith('http')) {
    const parts = publicIdOrUrl.split('/');
    const uploadIdx = parts.indexOf('upload');
    if (uploadIdx !== -1) {
      const withVersion = parts.slice(uploadIdx + 1).join('/');
      publicId = withVersion.replace(/^v\d+\//, '').replace(/\.[^.]+$/, '');
    }
  }
  await cloudinaryClient.uploader.destroy(publicId);
}

export async function parseFormDataFile(
  formData: FormData,
  fieldName: string
): Promise<Buffer | null> {
  const file = formData.get(fieldName) as File | null;
  if (!file) return null;
  const arrayBuffer = await file.arrayBuffer();
  return Buffer.from(arrayBuffer);
}
