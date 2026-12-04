import { useGalaxy } from "../context/GalaxyContext";

export default function Toast() {
  const { toast } = useGalaxy();

  return (
    <div
      className={`mg-toast ${toast.visible ? "show" : ""}`}
      id="mgToast"
      role="status"
      aria-live="polite"
    >
      {toast.message}
    </div>
  );
}
