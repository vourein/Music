/* Music Study 1.4 — Audio Input Engine
 * Stage 1: microphone and local audio-file input + input-level meter.
 * No audio is uploaded. No chord recognition is implemented in this stage.
 */
(function () {
  'use strict';

  function create(callbacks) {
    callbacks = callbacks || {};
    const onStatus = callbacks.onStatus || function () {};
    const onLevel = callbacks.onLevel || function () {};
    let context = null;
    let analyser = null;
    let sourceNode = null;
    let micStream = null;
    let sourceType = 'idle';
    let rafId = 0;
    let fileObjectUrl = null;
    let loadedFile = null;
    let connectedElement = null;
    let connectedElementSource = null;

    function status(type, message, help) {
      onStatus(type, message, help);
    }

    function ensureContext() {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) throw new Error('Browser ini belum mendukung Web Audio API.');
      if (!context) {
        context = new AudioContextClass();
        analyser = context.createAnalyser();
        analyser.fftSize = 2048;
        analyser.smoothingTimeConstant = 0.72;
      }
      if (context.state === 'suspended') return context.resume();
      return Promise.resolve();
    }

    function disconnectSource() {
      if (sourceNode) {
        try { sourceNode.disconnect(); } catch (_) {}
        sourceNode = null;
      }
      if (micStream) {
        micStream.getTracks().forEach(track => track.stop());
        micStream = null;
      }
      sourceType = 'idle';
      cancelAnimationFrame(rafId);
      onLevel(0);
    }

    function meterLoop() {
      if (!analyser || sourceType === 'idle') return;
      const data = new Uint8Array(analyser.fftSize);
      analyser.getByteTimeDomainData(data);
      let sum = 0;
      for (let i = 0; i < data.length; i++) {
        const sample = (data[i] - 128) / 128;
        sum += sample * sample;
      }
      const rms = Math.sqrt(sum / data.length);
      const level = Math.min(1, rms * 3.2);
      onLevel(level);
      rafId = requestAnimationFrame(meterLoop);
    }

    async function startMicrophone() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Akses mikrofon memerlukan browser modern dan HTTPS atau localhost.');
      }
      await ensureContext();
      disconnectSource();
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false
        },
        video: false
      });
      micStream = stream;
      sourceNode = context.createMediaStreamSource(stream);
      sourceNode.connect(analyser);
      sourceType = 'microphone';
      status('live', 'Microphone aktif', 'Arahkan mikrofon ke speaker yang memutar YouTube. Gunakan volume wajar dan kurangi suara sekitar.');
      meterLoop();
    }

    async function loadFile(file, audioElement) {
      if (!file || !file.type || !file.type.startsWith('audio/')) {
        throw new Error('Pilih file audio dengan format yang didukung browser.');
      }
      if (fileObjectUrl) URL.revokeObjectURL(fileObjectUrl);
      fileObjectUrl = URL.createObjectURL(file);
      loadedFile = file;
      audioElement.src = fileObjectUrl;
      audioElement.load();
      status('idle', 'File siap digunakan', file.name + ' · ' + (file.size / (1024 * 1024)).toFixed(1) + ' MB. Tekan Use uploaded audio, lalu Play pada pemutar.');
    }

    async function useFile(audioElement) {
      if (!loadedFile || !audioElement.src) throw new Error('Unggah file audio terlebih dahulu.');
      await ensureContext();
      disconnectSource();
      // A MediaElementAudioSourceNode can only be created once per element.
      if (connectedElement !== audioElement) {
        connectedElementSource = context.createMediaElementSource(audioElement);
        connectedElement = audioElement;
      }
      sourceNode = connectedElementSource;
      sourceNode.connect(analyser);
      // Keep uploaded audio audible while also feeding the analyser.
      sourceNode.connect(context.destination);
      sourceType = 'file';
      status('live', 'Audio file aktif', 'Tekan Play pada pemutar audio di atas. Level meter akan mengikuti audio yang diputar.');
      meterLoop();
    }

    function stop() {
      disconnectSource();
      status('idle', 'Input audio dihentikan', 'Pilih mikrofon atau file audio untuk memulai input kembali.');
    }

    function clearFile(audioElement) {
      if (sourceType === 'file') stop();
      if (audioElement) {
        audioElement.pause();
        audioElement.removeAttribute('src');
        audioElement.load();
      }
      if (fileObjectUrl) {
        URL.revokeObjectURL(fileObjectUrl);
        fileObjectUrl = null;
      }
      loadedFile = null;
      status('idle', 'File dihapus', 'Pilih mikrofon atau unggah file audio untuk melanjutkan.');
    }

    return {
      startMicrophone,
      loadFile,
      useFile,
      stop,
      clearFile,
      hasFile: () => !!loadedFile,
      getSourceType: () => sourceType
    };
  }

  window.MusicStudyAudio = { create };
})();
