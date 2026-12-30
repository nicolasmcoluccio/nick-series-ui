import { useState, type FormEvent } from "react";
import "../componentsStyles/portada.css";
import "../componentsStyles/entrada.css";
import BotonTema from "../components/BotonTema";
import { useTitulo } from "../hooks/useTitulo";
import logoNick from "../media/iconos/logo-nick-series.png";

interface EntradaProps {
  nombreGuardado: string;
  onEntrar: (nombre: string) => void;
  onProbarDemo: () => Promise<void>;
}

function Entrada({ nombreGuardado, onEntrar, onProbarDemo }: EntradaProps) {
  useTitulo("Entrar");
  const [nombre, setNombre] = useState(nombreGuardado);
  const [demo, setDemo] = useState<"lista" | "cargando" | "error">("lista");

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    if (nombre.trim()) onEntrar(nombre.trim());
  };

  const probar = async () => {
    setDemo("cargando");
    try {
      await onProbarDemo();
    } catch {
      setDemo("error");
    }
  };

  return (
    <main className="entrada">
      <div className="entrada__tema">
        <BotonTema />
      </div>
      <div className="entrada__slime" aria-hidden="true" />
      <img className="entrada__logo" src={logoNick} alt="Nick Series" />
      <div className="entrada__panel">
        <h1>{nombreGuardado ? "¡Volviste!" : "Entrá"}</h1>
        <p>Tus series, episodios y estrenos en un solo lugar.</p>
        <form onSubmit={enviar}>
          <label htmlFor="nombre">Tu nombre</label>
          <input id="nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={30} autoComplete="given-name" required />
          <button type="submit" className="boton">
            Entrar
          </button>
        </form>
        <p className="entrada__nota">Sin contraseña: tus series se guardan solo en este navegador.</p>
        <p className="entrada__separador">o</p>
        <button type="button" className="boton boton--tinta" onClick={probar} disabled={demo === "cargando"}>
          {demo === "cargando" ? "Preparando la demo..." : "Probar demo"}
        </button>
        <p className="entrada__nota" role="status">
          {demo === "error" ? "No pudimos preparar la demo. Probá de nuevo en unos segundos." : "Con series de ejemplo ya cargadas. Se borran al salir."}
        </p>
      </div>
    </main>
  );
}

export default Entrada;
