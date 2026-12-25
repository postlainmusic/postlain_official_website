export function buildQualifiedAndroidRelease(id, filename) {
  return {
    filename,
    device_validated: false,
    download_url: `/launcher/download/android/${id}`,
  };
}
