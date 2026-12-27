import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function BackButton({
  fallback = "/",
  label = "Back",
}) {
  const navigate = useNavigate();

  const handleBack = () => {
    // Agar browser history available hai to previous page
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }

    // Direct URL open hone par fallback
    navigate(fallback);
  };

  return (
    <></>
  );
}