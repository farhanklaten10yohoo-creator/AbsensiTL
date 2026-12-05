let api;

export async function loadFace() {
  if (api) return api;
  const faceapi = await import('@vladmandic/face-api');
  await Promise.all([
    faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
    faceapi.nets.faceLandmark68TinyNet.loadFromUri('/models'),
    faceapi.nets.faceRecognitionNet.loadFromUri('/models'),
  ]);
  api = faceapi;
  return api;
}

// Ambil 3 bingkai dari video, rata-ratakan. Hasil: array 128 angka, atau null kalau wajah tidak terbaca.
export async function capture(video) {
  const f = await loadFace();
  const opts = new f.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.5 });
  const all = [];
  for (let i = 0; i < 3; i++) {
    const r = await f.detectSingleFace(video, opts).withFaceLandmarks(true).withFaceDescriptor();
    if (r) all.push(Array.from(r.descriptor));
    await new Promise((ok) => setTimeout(ok, 250));
  }
  if (all.length < 2) return null;
  return all[0].map((_, i) => all.reduce((s, d) => s + d[i], 0) / all.length);
}
