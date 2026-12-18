import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Crop, Replace, Upload, Save } from "lucide-react";
import { supabase } from "@/lib/supabase-config";
import { createMediaUpload } from "@/lib/cms/admin.functions";
import { getMediaUsage, replaceMedia } from "@/lib/cms/media.functions";
import { deleteMedia } from "@/lib/cms/extras.functions";
export function MediaTools({
  id,
  url,
  mime,
  refresh,
}: {
  id: string;
  url: string;
  mime: string;
  refresh: () => Promise<void>;
}) {
  const [usage, setUsage] = useState<string[]>([]);
  const [status, setStatus] = useState("");
  const [crop, setCrop] = useState(false);
  const [busy, setBusy] = useState(false);
  const [rect, setRect] = useState({ x: 0, y: 0, w: 100, h: 100, out: 1200 });
  const canvas = useRef<HTMLCanvasElement>(null);
  const image = useRef<HTMLImageElement | null>(null);
  const prepare = useServerFn(createMediaUpload);
  const replace = useServerFn(replaceMedia);
  const read = useServerFn(getMediaUsage);
  const remove = useServerFn(deleteMedia);
  useEffect(() => {
    read({ data: { id } })
      .then(setUsage)
      .catch(() => setStatus("Usage could not be checked."));
  }, [id]);
  async function store(file: File) {
    setBusy(true);
    try {
      const p = await prepare({
        data: { name: file.name, mime: file.type as "image/jpeg", size: file.size },
      });
      const { error } = await supabase.storage
        .from("cms-media")
        .uploadToSignedUrl(p.path, p.token, file, { contentType: file.type });
      if (error) throw new Error("The file could not be uploaded.");
      await replace({ data: { id, path: p.path, mime: file.type as "image/jpeg" } });
      await refresh();
      setStatus("Media replaced across linked website content.");
      setCrop(false);
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "Replacement failed.");
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    if (!crop) return;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      image.current = img;
      draw(img);
    };
    img.onerror = () =>
      setStatus("This image cannot be loaded for cropping. Upload a replacement instead.");
    img.src = url;
  }, [crop, url]);
  function draw(img = image.current) {
    const c = canvas.current;
    if (!img || !c) return;
    const w = (img.naturalWidth * rect.w) / 100,
      h = (img.naturalHeight * rect.h) / 100;
    c.width = Math.min(rect.out, Math.round(w));
    c.height = Math.round((c.width * h) / w);
    c.getContext("2d")?.drawImage(
      img,
      (img.naturalWidth * rect.x) / 100,
      (img.naturalHeight * rect.y) / 100,
      w,
      h,
      0,
      0,
      c.width,
      c.height,
    );
  }
  useEffect(() => {
    draw();
  }, [rect]);
  return (
    <div className="admin-media-tools">
      <h3>Used in</h3>
      {usage.length ? (
        <ul>
          {usage.map((u, i) => (
            <li key={i}>{u}</li>
          ))}
        </ul>
      ) : (
        <p>No linked content found.</p>
      )}
      <label className="admin-replace-file">
        <Replace size={15} />
        Replace file
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm"
          disabled={busy}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f && window.confirm("Replace this file in all linked website content?")) store(f);
          }}
        />
      </label>
      {mime.startsWith("image/") && (
        <Button variant="outline" size="sm" onClick={() => setCrop(!crop)}>
          <Crop />
          Crop and resize
        </Button>
      )}
      {crop && (
        <div className="admin-crop-controls">
          <canvas ref={canvas} />
          {(["x", "y", "w", "h", "out"] as const).map((k) => (
            <label className="admin-field" key={k}>
              {k === "out"
                ? "Output width"
                : k === "x"
                  ? "Left"
                  : k === "y"
                    ? "Top"
                    : k === "w"
                      ? "Width (%)"
                      : "Height (%)"}
              <input
                type="range"
                min={k === "out" ? 100 : k === "w" || k === "h" ? 10 : 0}
                max={
                  k === "out"
                    ? 2400
                    : k === "x" || k === "y"
                      ? 100 - rect[k === "x" ? "w" : "h"]
                      : 100 - rect[k === "w" ? "x" : "y"]
                }
                value={rect[k]}
                onChange={(e) => setRect({ ...rect, [k]: Number(e.target.value) })}
              />
              <span>{rect[k]}</span>
            </label>
          ))}
          <Button
            variant="brand"
            size="sm"
            disabled={busy}
            onClick={() => {
              try {
                canvas.current?.toBlob(
                  (blob) => {
                    if (blob) store(new File([blob], "cropped-image.jpg", { type: "image/jpeg" }));
                  },
                  "image/jpeg",
                  0.9,
                );
              } catch {
                setStatus("This remote image blocks cropping. Upload it into the library first.");
              }
            }}
          >
            <Save />
            Save cropped replacement
          </Button>
        </div>
      )}
      {status && <p role="status">{status}</p>}
      <Button
        variant="outline"
        size="sm"
        disabled={busy || usage.length > 0}
        onClick={async () => {
          if (!window.confirm("Permanently delete this unused media file?")) return;
          try {
            await remove({ data: { id } });
            await refresh();
            setStatus("Unused media deleted");
          } catch (e) {
            setStatus(e instanceof Error ? e.message : "The file could not be deleted.");
          }
        }}
      >
        Delete unused file
      </Button>
    </div>
  );
}
