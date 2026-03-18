// hooks/useMediaRecorder.js
import { useRef, useState, useCallback } from "react";

export function useMediaRecorder() {

  const [isRecording, setIsRecording] = useState(false);

  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  // ─────────────────────────────
  // Start Recording
  // ─────────────────────────────
  const startRecording = useCallback((stream) => {

    if (!stream) {
      console.warn("No stream provided for recording");
      return;
    }

    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      return;
    }

    chunksRef.current = [];

    // Detect if stream has video
    const hasVideo = stream.getVideoTracks().length > 0;

    let mimeType = "";

    if (hasVideo) {
      if (MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus"))
        mimeType = "video/webm;codecs=vp9,opus";
      else if (MediaRecorder.isTypeSupported("video/webm;codecs=vp8,opus"))
        mimeType = "video/webm;codecs=vp8,opus";
      else if (MediaRecorder.isTypeSupported("video/webm"))
        mimeType = "video/webm";
    } else {
      if (MediaRecorder.isTypeSupported("audio/webm;codecs=opus"))
        mimeType = "audio/webm;codecs=opus";
      else if (MediaRecorder.isTypeSupported("audio/webm"))
        mimeType = "audio/webm";
    }

    try {

      const recorder = new MediaRecorder(
        stream,
        mimeType ? { mimeType } : {}
      );

      recorder.ondataavailable = (e) => {

        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }

      };

      recorder.onerror = (err) => {
        console.error("MediaRecorder error:", err);
      };

      recorder.start(1000);

      mediaRecorderRef.current = recorder;
      setIsRecording(true);

    } catch (err) {

      console.error("Failed to start recording:", err);

    }

  }, []);

  // ─────────────────────────────
  // Stop Recording
  // ─────────────────────────────
  const stopRecording = useCallback(() => {

    return new Promise((resolve) => {

      const recorder = mediaRecorderRef.current;

      if (!recorder || recorder.state === "inactive") {
        resolve(null);
        return;
      }

      recorder.onstop = () => {

        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "video/webm",
        });

        chunksRef.current = [];
        mediaRecorderRef.current = null;

        setIsRecording(false);

        console.log("🎙️ Recording stopped, size:", blob.size);

        resolve(blob);

      };

      recorder.stop();

    });

  }, []);

  return {
    isRecording,
    startRecording,
    stopRecording,
  };
}