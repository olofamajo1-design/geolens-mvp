"use client";

import { useState } from "react";

// "Save this story" keeps a bookmark on this device only (no reader accounts in Phase 0).
export default function SaveStory({ slug }) {
  const [message, setMessage] = useState("");
  function save() {
    try {
      const saved = JSON.parse(localStorage.getItem("geolens-saved") ?? "[]");
      if (!saved.includes(slug)) saved.push(slug);
      localStorage.setItem("geolens-saved", JSON.stringify(saved));
      setMessage("Saved on this device");
    } catch {
      setMessage("This browser could not save the story.");
    }
  }
  return (
    <div className="flow--tight">
      <button type="button" className="button button--primary button--block" onClick={save}>Save this story</button>
      <p className="save-status" role="status">{message}</p>
    </div>
  );
}
