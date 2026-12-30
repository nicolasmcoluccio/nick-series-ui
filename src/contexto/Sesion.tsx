import { createContext, useContext, useState, type ReactNode } from "react";
import { borrarSeguidas, guardarSeguidas, leerAnteriores } from "../almacen/seguimiento";
import { CLAVE_SEGUIMIENTO, guardarNombre, guardarSesion, leerNombre, leerSesion, type Sesion } from "../almacen/sesion";
import Conversion from "../pages/Conversion";
import Entrada from "../pages/Entrada";
import { armarDemo } from "../utils/demo";
import { SeguimientoProvider } from "./Seguimiento";

interface DatosSesion {
  nombre: string;
  esDemo: boolean;
  salir: () => void;
}

const Contexto = createContext<DatosSesion | null>(null);

/*
 * Ingreso de muestra: separa la demo de las series propias, pero no protege nada.
 * Por eso no pide contraseña. Todo queda en el navegador.
 */
export function SesionProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState(leerSesion);
  const [faltaConvertir, setFaltaConvertir] = useState(() => leerAnteriores().length > 0);
  const [nombre, setNombre] = useState(leerNombre);

  const cambiarSesion = (nueva: Sesion | null) => {
    guardarSesion(nueva);
    setSesion(nueva);
  };

  const entrar = (elegido: string) => {
    guardarNombre(elegido);
    setNombre(elegido);
    cambiarSesion("personal");
  };

  const probarDemo = async () => {
    guardarSeguidas(await armarDemo(), CLAVE_SEGUIMIENTO.demo);
    cambiarSesion("demo");
  };

  const salir = () => {
    if (sesion === "demo") borrarSeguidas(CLAVE_SEGUIMIENTO.demo);
    cambiarSesion(null);
  };

  if (!sesion) return <Entrada nombreGuardado={nombre} onEntrar={entrar} onProbarDemo={probarDemo} />;
  if (sesion === "personal" && faltaConvertir) return <Conversion onLista={() => setFaltaConvertir(false)} />;

  return (
    <Contexto.Provider value={{ nombre, esDemo: sesion === "demo", salir }}>
      <SeguimientoProvider key={sesion} clave={CLAVE_SEGUIMIENTO[sesion]}>
        {children}
      </SeguimientoProvider>
    </Contexto.Provider>
  );
}

export function useSesion() {
  const valor = useContext(Contexto);
  if (!valor) throw new Error("useSesion necesita un SesionProvider");
  return valor;
}
