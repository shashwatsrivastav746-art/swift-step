import { useState } from "react";
import ShoeArt from "./ShoeArt.jsx";
import { getShoeImage } from "../utils/shoeImages.js";

export default function ShoeImage({ product, main, accent }) {
  const [failed, setFailed] = useState(false);

  if (failed) return <ShoeArt main={main} accent={accent} />;

  return (
    <img
      className="shoe-image"
      src={getShoeImage(product)}
      alt={`${product.brand ? `${product.brand} ` : ""}${product.name} shoe`}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}
