import { useState, useEffect } from "react";
import type { Serie } from "./types";
import { useBusquedaSeries } from "./hooks/useBusquedaSeries";
import Header from "./components/Header";
import Portada from "./components/Portada";
import ListaSeries from "./components/ListaSeries";
import Footer from "./components/Footer";

function App() {
  const [favoritas, setFavoritas] = useState<Serie[]>(() => JSON.parse(localStorage.getItem("seriesFavoritas") ?? "[]") ?? []);
  const [busqueda, setBusqueda] = useState("");
  const { series, estado } = useBusquedaSeries(busqueda);

  useEffect(() => {
    localStorage.setItem("seriesFavoritas", JSON.stringify(favoritas));
  }, [favoritas]);

  const quitarFavorita = ({ id }: Serie) => setFavoritas((actuales) => actuales.filter((serie) => serie.id !== id));

  const buscar = (texto: string) => {
    setBusqueda(texto);
    // Los resultados arrancan arriba de todo, porque al buscar se oculta la portada.
    document.documentElement.scrollTop = 0;
  };

  return (
    <>
      <Header favoritas={favoritas} onQuitarFavorita={quitarFavorita} busqueda={busqueda} onBuscar={buscar} />
      {!busqueda.trim() && <Portada />}
      <ListaSeries series={series} seriesFavoritas={favoritas} agregarSerie={setFavoritas} busquedaSerie={busqueda} estadoBusqueda={estado} />
      <Footer />
    </>
  );
}

export default App;
