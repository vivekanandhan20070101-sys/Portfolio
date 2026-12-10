import { v2 as cloudinary } from 'cloudinary';

// Configure from env: either CLOUDINARY_URL (cloudinary://key:secret@cloud)
// or the individual CLOUDINARY_CLOUD_NAME / _API_KEY / _API_SECRET vars.
// When nothing is set, the storage service falls back to local disk uploads.
let configured = false;
if (process.env.CLOUDINARY_URL) {
  cloudinary.config({ secure: true });
  configured = true;
} else if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  configured = true;
}

export { cloudinary };
export const isCloudinaryConfigured = () => configured;
