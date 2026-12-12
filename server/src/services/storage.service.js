import { v2 as cloudinary } from 'cloudinary';
import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env.js';
import { slugify } from '../utils/slugify.js';

const useCloudinary = Boolean(env.cloudinary.cloudName && env.cloudinary.apiKey && env.cloudinary.apiSecret);
if (useCloudinary) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
  });
}

const UPLOAD_DIR = path.resolve('uploads');
const EXTENSIONS = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

// "IMG_2034 (1).JPG" -> "img-2034-1", keeps the name the advertiser gave the photo
function baseName(originalname) {
  const name = slugify(path.parse(originalname || '').name).slice(0, 60);
  return name || 'foto';
}

// imoveis/2026/12
function monthFolder(date = new Date()) {
  return path.posix.join('imoveis', String(date.getFullYear()), String(date.getMonth() + 1).padStart(2, '0'));
}

async function exists(file) {
  try {
    await fs.access(file);
    return true;
  } catch {
    return false;
  }
}

// sala.jpg, sala-2.jpg, sala-3.jpg ...
async function freeLocalName(dir, name, ext) {
  let candidate = `${name}${ext}`;
  for (let n = 2; await exists(path.join(dir, candidate)); n += 1) candidate = `${name}-${n}${ext}`;
  return candidate;
}

function uploadToCloudinary(buffer, folder, publicId) {
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        { folder, public_id: publicId, unique_filename: false, overwrite: false, transformation: [{ width: 1920, crop: 'limit', quality: 'auto' }] },
        (err, res) => (err ? reject(err) : resolve(res)),
      )
      .end(buffer);
  });
}

/** Stores an image buffer and returns { url, publicId }. Cloudinary in production, local disk in development. */
export async function saveImage(file, baseUrl) {
  const name = baseName(file.originalname);
  const folder = monthFolder();

  if (useCloudinary) {
    // overwrite:false hands back the existing asset when the name is taken, so try sala, sala-2, sala-3 ...
    for (let n = 1; n < 50; n += 1) {
      const result = await uploadToCloudinary(file.buffer, `bateu/${folder}`, n === 1 ? name : `${name}-${n}`);
      if (!result.existing) return { url: result.secure_url, publicId: result.public_id };
    }
    throw new Error(`Could not find a free file name for ${name}`);
  }

  const dir = path.join(UPLOAD_DIR, folder);
  await fs.mkdir(dir, { recursive: true });
  const fileName = await freeLocalName(dir, name, EXTENSIONS[file.mimetype] || '.jpg');
  await fs.writeFile(path.join(dir, fileName), file.buffer);
  const relative = path.posix.join(folder, fileName);
  return { url: `${baseUrl}/uploads/${relative}`, publicId: `local:${relative}` };
}

export async function deleteImage(publicId) {
  if (!publicId || publicId.startsWith('demo:')) return; // shared demo photos on a CDN: never delete
  if (publicId.startsWith('local:')) {
    const target = path.resolve(UPLOAD_DIR, publicId.slice(6));
    if (target.startsWith(UPLOAD_DIR + path.sep)) await fs.rm(target, { force: true });
  } else if (useCloudinary) {
    await cloudinary.uploader.destroy(publicId);
  }
}
