"""Minimal local webcam preview for LiveAvatar Studio.

This phase validates camera access and the desktop UI only. It does not
perform face replacement or generate synthetic identity output.
"""

from __future__ import annotations

import tkinter as tk
from tkinter import messagebox

import cv2
from PIL import Image, ImageTk


class LiveAvatarApp:
    def __init__(self, root: tk.Tk) -> None:
        self.root = root
        self.root.title("LiveAvatar Studio — Prototype")
        self.root.geometry("960x680")
        self.root.minsize(720, 520)
        self.capture: cv2.VideoCapture | None = None
        self.after_id: str | None = None
        self.preview_image: ImageTk.PhotoImage | None = None

        header = tk.Frame(root, padx=18, pady=14)
        header.pack(fill=tk.X)
        tk.Label(header, text="LiveAvatar Studio", font=("Segoe UI", 20, "bold")).pack(anchor="w")
        tk.Label(
            header,
            text="Phase 0: local webcam and desktop pipeline check",
            font=("Segoe UI", 10),
            fg="#555555",
        ).pack(anchor="w", pady=(3, 0))

        self.preview = tk.Label(
            root,
            text="Camera is stopped\n\nClick Start Camera to test your webcam.",
            bg="#171717",
            fg="white",
            font=("Segoe UI", 13),
            justify=tk.CENTER,
        )
        self.preview.pack(fill=tk.BOTH, expand=True, padx=18, pady=8)

        controls = tk.Frame(root, padx=18, pady=12)
        controls.pack(fill=tk.X)
        self.start_button = tk.Button(controls, text="Start Camera", command=self.start_camera, width=16)
        self.start_button.pack(side=tk.LEFT)
        self.stop_button = tk.Button(controls, text="Stop Camera", command=self.stop_camera, width=16, state=tk.DISABLED)
        self.stop_button.pack(side=tk.LEFT, padx=(8, 0))
        self.status = tk.StringVar(value="Ready — camera is not active.")
        tk.Label(root, textvariable=self.status, anchor="w", padx=18, pady=8, fg="#444444").pack(fill=tk.X)

        self.root.protocol("WM_DELETE_WINDOW", self.on_close)

    def start_camera(self) -> None:
        if self.capture is not None:
            return

        # CAP_DSHOW is usually the most reliable webcam backend on Windows.
        capture = cv2.VideoCapture(0, cv2.CAP_DSHOW)
        if not capture.isOpened():
            capture.release()
            messagebox.showerror(
                "Camera unavailable",
                "Could not open camera 0. Check Windows camera permissions and close other apps using the webcam.",
            )
            self.status.set("Camera unavailable. Check Windows camera permissions.")
            return

        self.capture = capture
        self.start_button.configure(state=tk.DISABLED)
        self.stop_button.configure(state=tk.NORMAL)
        self.status.set("Camera active — preview is processed locally on this computer.")
        self.update_frame()

    def update_frame(self) -> None:
        if self.capture is None:
            return

        ok, frame = self.capture.read()
        if not ok:
            self.status.set("Could not read a frame from the camera.")
            self.stop_camera()
            return

        frame = cv2.flip(frame, 1)
        frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        image = Image.fromarray(frame_rgb)

        # Fit the preview area without distorting the camera image.
        width = max(self.preview.winfo_width(), 320)
        height = max(self.preview.winfo_height(), 240)
        image.thumbnail((width, height), Image.Resampling.LANCZOS)
        self.preview_image = ImageTk.PhotoImage(image=image)
        self.preview.configure(image=self.preview_image, text="")
        self.after_id = self.root.after(15, self.update_frame)

    def stop_camera(self) -> None:
        if self.after_id is not None:
            self.root.after_cancel(self.after_id)
            self.after_id = None
        if self.capture is not None:
            self.capture.release()
            self.capture = None
        self.preview_image = None
        self.preview.configure(image="", text="Camera is stopped\n\nClick Start Camera to test your webcam.")
        self.start_button.configure(state=tk.NORMAL)
        self.stop_button.configure(state=tk.DISABLED)
        self.status.set("Ready — camera is not active.")

    def on_close(self) -> None:
        self.stop_camera()
        self.root.destroy()


def main() -> None:
    root = tk.Tk()
    LiveAvatarApp(root)
    root.mainloop()
