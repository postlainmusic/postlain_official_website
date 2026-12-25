export function onRequest(context) {
  const release = context?.data?.release || {
    app_id: "com.postlain.launcher",
    size_bytes: 0,
    sha256: "",
  };
  const headers = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
  return new Response(
    JSON.stringify({
      package: release.app_id,
      size: release.size_bytes,
      sha256: release.sha256,
      url: "/launcher/download",
    }),
    { headers }
  );
}
