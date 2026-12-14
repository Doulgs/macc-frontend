import { permanentRedirect } from "next/navigation";

// The catalog was split into products and services; old links land on products.
export default function Page() {
  permanentRedirect("/produtos");
}
