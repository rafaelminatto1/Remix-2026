import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { deleteObject, getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { v4 as uuidv4 } from "uuid";
import { auth, db, storage } from "../lib/firebase";

export const VALID_MIME_TYPES = {
  image: ["image/jpeg", "image/png", "image/webp"],
  video: ["video/mp4", "video/quicktime"],
  pdf: ["application/pdf"],
};

export const MAX_SIZES = {
  image: 15 * 1024 * 1024,
  video: 150 * 1024 * 1024,
  pdf: 30 * 1024 * 1024,
};

type ClinicalAssetUpload = {
  file: File | Blob;
  filename: string;
  mimeType: string;
  clinicId: string;
  patientId?: string;
  sessionId?: string;
  hash?: string;
  thumbnailDataUrl?: string;
  metadata?: Record<string, string>;
};

async function uploadDataUrl(path: string, dataUrl: string) {
  const blob = await fetch(dataUrl).then((res) => res.blob());
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, blob, { contentType: blob.type || "image/webp" });
  return getDownloadURL(storageRef);
}

export const storageService = {
  uploadFile: async (file: File | Blob, filename: string, clinicId: string) => {
    const ext = filename.split(".").pop();
    const path = `clinics/${clinicId}/files/${uuidv4()}.${ext}`;
    const storageRef = ref(storage, path);

    await uploadBytes(storageRef, file);
    const url = await getDownloadURL(storageRef);

    return {
      url,
      path,
    };
  },

  uploadClinicalAsset: async ({
    file,
    filename,
    mimeType,
    clinicId,
    patientId,
    sessionId,
    hash,
    thumbnailDataUrl,
    metadata = {},
  }: ClinicalAssetUpload) => {
    const ext = filename.includes(".") ? filename.split(".").pop() : "bin";
    const id = uuidv4();
    const basePath = `patients/${patientId || "unlinked"}/files`;
    const path = `${basePath}/${id}.${ext}`;
    const storageRef = ref(storage, path);

    await uploadBytes(storageRef, file, {
      contentType: mimeType,
      customMetadata: {
        clinicId,
        ...(patientId ? { patientId } : {}),
        ...(sessionId ? { sessionId } : {}),
        ...(hash ? { sha256: hash } : {}),
        ...metadata,
      },
    });

    const url = await getDownloadURL(storageRef);
    let thumbnailUrl = "";
    if (thumbnailDataUrl?.startsWith("data:")) {
      thumbnailUrl = await uploadDataUrl(`${basePath}/thumbs/${id}.webp`, thumbnailDataUrl);
    }

    const payload = {
      clinicId,
      patientId: patientId || null,
      sessionId: sessionId || null,
      filename,
      mimeType,
      sizeBytes: file.size,
      hash: hash || null,
      storagePath: path,
      url,
      thumbnailUrl,
      uploadedBy: auth.currentUser?.uid || null,
      metadata,
      createdAt: serverTimestamp(),
    };

    const docRef = await addDoc(collection(db, "files"), payload);
    return {
      id: docRef.id,
      ...payload,
      createdAt: new Date().toISOString(),
    };
  },

  deleteFileByPath: async (path: string) => {
    const storageRef = ref(storage, path);
    await deleteObject(storageRef);
  },
};
