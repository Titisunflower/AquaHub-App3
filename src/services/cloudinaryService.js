// src/services/cloudinaryService.js
//
// Free image hosting for report photos — no credit card required.
//
// SETUP (do this once):
// 1. Go to https://cloudinary.com and click "Sign up free" (no card needed).
// 2. On your Dashboard's home page, copy your "Cloud name" (shown near the top).
// 3. In the left sidebar go to Settings (gear icon) → Upload → scroll to
//    "Upload presets" → click "Add upload preset".
// 4. Set "Signing Mode" to UNSIGNED (this is what lets the app upload directly
//    without needing a secret key baked into the app). Save it and copy its name.
// 5. Paste both values below.

const CLOUD_NAME = "dteajlnce";
const UPLOAD_PRESET = "aquahub_unsigned";

const UPLOAD_URL = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;

// Uploads a local photo (from camera/gallery) and returns its public URL.
// Works the same way uploadReportPhoto used to, so nothing else in the app needs to change.
export async function uploadReportPhoto(localUri, userId) {
  if (CLOUD_NAME === "YOUR_CLOUD_NAME") {
    throw new Error(
      "Cloudinary isn't set up yet — open src/services/cloudinaryService.js and follow the setup steps at the top of the file."
    );
  }

  const formData = new FormData();
  formData.append("file", {
    uri: localUri,
    type: "image/jpeg",
    name: `${userId}_${Date.now()}.jpg`,
  });
  formData.append("upload_preset", UPLOAD_PRESET);
  formData.append("folder", "aquahub_reports");

  const response = await fetch(UPLOAD_URL, {
    method: "POST",
    body: formData,
    headers: { "Content-Type": "multipart/form-data" },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data?.error?.message || "Photo upload failed. Please try again.");
  }

  return data.secure_url; // the public URL to store in Firestore
}
