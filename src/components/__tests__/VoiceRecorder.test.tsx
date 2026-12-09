import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { VoiceRecorder } from "../VoiceRecorder";

afterEach(() => vi.unstubAllGlobals());

it("stops the microphone and recorder when voice mode is unmounted", async () => {
  const stopTrack = vi.fn();
  const stopRecorder = vi.fn();
  const closeContext = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { mediaDevices: { getUserMedia: vi.fn().mockResolvedValue({ getTracks: () => [{ stop: stopTrack }] }) } });
  vi.stubGlobal("MediaRecorder", class {
    static isTypeSupported() { return true; }
    state = "recording";
    start() {}
    stop = stopRecorder;
  });
  vi.stubGlobal("AudioContext", class {
    close = closeContext;
    createMediaStreamSource() { return { connect() {} }; }
    createAnalyser() { return { fftSize: 256, frequencyBinCount: 2, getByteFrequencyData() {} }; }
  });
  vi.stubGlobal("requestAnimationFrame", vi.fn(() => 1));
  vi.stubGlobal("cancelAnimationFrame", vi.fn());
  const { unmount } = render(<VoiceRecorder onRecordingComplete={vi.fn()} />);
  fireEvent.click(screen.getByRole("button", { name: "Start recording" }));
  await waitFor(() => expect(screen.getByRole("button", { name: "Stop recording" })).toBeInTheDocument());
  unmount();
  expect(stopTrack).toHaveBeenCalledOnce();
  expect(stopRecorder).toHaveBeenCalledOnce();
  expect(closeContext).toHaveBeenCalledOnce();
});
