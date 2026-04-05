import { useEffect, useRef, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Square, Circle, Type, Pencil, ArrowUpRight, Eraser, Trash2, Download } from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

type ToolType = "rectangle" | "ellipse" | "line" | "text" | "freehand" | "arrow" | "select";

interface Element {
  id: string;
  type: ToolType;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  strokeWidth: number;
  content?: string;
  points?: [number, number][];
}

export default function WhiteboardPage() {
  const navigate = useNavigate();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [elements, setElements] = useState<Element[]>([]);
  const [tool, setTool] = useState<ToolType>("rectangle");
  const [color, setColor] = useState("#22d3ee");
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });
  const [currentElement, setCurrentElement] = useState<Element | null>(null);
  const [whiteboardId, setWhiteboardId] = useState<string | null>(null);
  const [title, setTitle] = useState("Untitled Whiteboard");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const parent = canvas.parentElement;
      if (parent) {
        canvas.width = parent.clientWidth;
        canvas.height = parent.clientHeight;
        redraw();
      }
    };

    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [elements]);

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1;
    for (let x = 0; x < canvas.width; x += 20) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += 20) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    [...elements, currentElement].filter(Boolean).forEach((el) => {
      if (!el) return;
      ctx.strokeStyle = el.color;
      ctx.lineWidth = el.strokeWidth;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      if (el.type === "rectangle") {
        ctx.strokeRect(el.x, el.y, el.width, el.height);
      } else if (el.type === "ellipse") {
        ctx.beginPath();
        ctx.ellipse(
          el.x + el.width / 2,
          el.y + el.height / 2,
          Math.abs(el.width / 2),
          Math.abs(el.height / 2),
          0,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      } else if (el.type === "line" || el.type === "arrow") {
        ctx.beginPath();
        ctx.moveTo(el.x, el.y);
        ctx.lineTo(el.x + el.width, el.y + el.height);
        ctx.stroke();
        if (el.type === "arrow") {
          const angle = Math.atan2(el.height, el.width);
          const headLen = 10;
          const endX = el.x + el.width;
          const endY = el.y + el.height;
          ctx.beginPath();
          ctx.moveTo(endX, endY);
          ctx.lineTo(endX - headLen * Math.cos(angle - Math.PI / 6), endY - headLen * Math.sin(angle - Math.PI / 6));
          ctx.moveTo(endX, endY);
          ctx.lineTo(endX - headLen * Math.cos(angle + Math.PI / 6), endY - headLen * Math.sin(angle + Math.PI / 6));
          ctx.stroke();
        }
      } else if (el.type === "text" && el.content) {
        ctx.fillStyle = el.color;
        ctx.font = `${el.strokeWidth * 6}px sans-serif`;
        ctx.fillText(el.content, el.x, el.y);
      } else if (el.type === "freehand" && el.points) {
        ctx.beginPath();
        el.points.forEach((point, i) => {
          if (i === 0) ctx.moveTo(point[0], point[1]);
          else ctx.lineTo(point[0], point[1]);
        });
        ctx.stroke();
      }
    });
  }, [elements, currentElement]);

  useEffect(() => {
    redraw();
  }, [redraw]);

  const getMousePos = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const pos = getMousePos(e);
    setIsDrawing(true);
    setStartPos(pos);

    if (tool === "freehand") {
      setCurrentElement({
        id: Date.now().toString(),
        type: "freehand",
        x: pos.x,
        y: pos.y,
        width: 0,
        height: 0,
        color,
        strokeWidth,
        points: [[pos.x, pos.y]],
      });
    } else if (tool === "text") {
      const text = prompt("Enter text:");
      if (text) {
        const newEl: Element = {
          id: Date.now().toString(),
          type: "text",
          x: pos.x,
          y: pos.y,
          width: 0,
          height: 0,
          color,
          strokeWidth,
          content: text,
        };
        setElements((prev) => [...prev, newEl]);
      }
      setIsDrawing(false);
    } else {
      setCurrentElement({
        id: Date.now().toString(),
        type: tool,
        x: pos.x,
        y: pos.y,
        width: 0,
        height: 0,
        color,
        strokeWidth,
      });
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !currentElement) return;
    const pos = getMousePos(e);

    if (currentElement.type === "freehand") {
      setCurrentElement({
        ...currentElement,
        points: [...(currentElement.points || []), [pos.x, pos.y]],
      });
    } else {
      setCurrentElement({
        ...currentElement,
        width: pos.x - startPos.x,
        height: pos.y - startPos.y,
      });
    }
  };

  const handleMouseUp = () => {
    if (currentElement) {
      setElements((prev) => [...prev, currentElement]);
      setCurrentElement(null);
    }
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    setElements([]);
    setCurrentElement(null);
  };

  const saveWhiteboard = async () => {
    if (!whiteboardId) {
      try {
        const res = await fetch(`${API_URL}/api/whiteboards`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title }),
        });
        if (res.ok) {
          const data = await res.json();
          setWhiteboardId(data._id);
        }
      } catch (err) {
        console.error("Failed to save whiteboard:", err);
      }
    } else {
      try {
        await fetch(`${API_URL}/api/whiteboards/${whiteboardId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ elements, title }),
        });
      } catch (err) {
        console.error("Failed to update whiteboard:", err);
      }
    }
  };

  const exportCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `${title}.png`;
    link.href = canvas.toDataURL();
    link.click();
  };

  const tools: { id: ToolType; icon: React.ReactNode; label: string }[] = [
    { id: "rectangle", icon: <Square className="h-4 w-4" />, label: "Rectangle" },
    { id: "ellipse", icon: <Circle className="h-4 w-4" />, label: "Ellipse" },
    { id: "line", icon: <ArrowUpRight className="h-4 w-4" />, label: "Line" },
    { id: "arrow", icon: <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>, label: "Arrow" },
    { id: "freehand", icon: <Pencil className="h-4 w-4" />, label: "Freehand" },
    { id: "text", icon: <Type className="h-4 w-4" />, label: "Text" },
  ];

  return (
    <div className="flex h-screen flex-col bg-slate-950 text-white">
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-4 py-3">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate("/dashboard")} className="text-slate-400 hover:text-white">
            <ArrowLeft className="h-4 w-4" />
          </button>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="rounded-lg border border-transparent bg-transparent px-2 py-1 text-sm font-medium text-white focus:border-cyan-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          {tools.map((t) => (
            <button
              key={t.id}
              onClick={() => setTool(t.id)}
              title={t.label}
              className={`rounded-lg p-2 transition ${
                tool === t.id ? "bg-cyan-600 text-white" : "text-slate-400 hover:bg-slate-700 hover:text-white"
              }`}
            >
              {t.icon}
            </button>
          ))}

          <div className="mx-2 h-6 w-px bg-slate-700" />

          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="h-8 w-8 cursor-pointer rounded-lg border border-slate-600 bg-transparent"
          />

          <select
            value={strokeWidth}
            onChange={(e) => setStrokeWidth(Number(e.target.value))}
            className="rounded-lg border border-slate-600 bg-slate-800 px-2 py-1.5 text-xs text-white"
          >
            <option value={1}>Thin</option>
            <option value={2}>Normal</option>
            <option value={4}>Thick</option>
            <option value={6}>Bold</option>
          </select>

          <div className="mx-2 h-6 w-px bg-slate-700" />

          <button onClick={clearCanvas} title="Clear" className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-700 hover:text-rose-400">
            <Trash2 className="h-4 w-4" />
          </button>
          <button onClick={exportCanvas} title="Export" className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-700 hover:text-white">
            <Download className="h-4 w-4" />
          </button>
          <button onClick={saveWhiteboard} className="rounded-lg bg-cyan-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-cyan-500">
            Save
          </button>
        </div>
      </div>

      <div className="flex-1">
        <canvas
          ref={canvasRef}
          className="h-full w-full cursor-crosshair"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        />
      </div>
    </div>
  );
}
