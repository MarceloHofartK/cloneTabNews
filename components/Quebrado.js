import { useEffect, useState } from "react";

export default function Quebrado() {
  const [n, setN] = useState(0);
  useEffect(() => { setN(1) }, []);
  return <p>{n}</p>
}
