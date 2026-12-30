import { useState } from "react";
import type { Serie } from "./types";
import { useBusquedaSeries } from "./hooks/useBusquedaSeries";
import { useSeriesDestacadas } from "./hooks/useSeriesDestacadas";
import { useFavoritas } from "./hooks/useFavoritas";
import Header from "./components/Header";
import Portada from "./components/Portada";
import FichaSerie from "./components/FichaSerie";
import ListaSeries from "./components/ListaSeries";
import Footer from "./components/Footer";

function App() {
  const { favoritas, esFavorita, alternarFavorita } = useFavoritas();
  const [busqueda, setBusqueda] = useState("");
  const [serieAbierta, setSerieAbierta] = useState<Serie | null>(null);
  const resultados = useBusquedaSeries(busqueda);
  const destacadas = useSeriesDestacadas();
  const termino = busqueda.trim();
  const { series, estado, reintentar } = termino ? resultados : destacadas;

  const buscar = (texto: string) => {
    setBusqueda(texto);
    // Los resultados arrancan arriba de todo, porque al buscar se oculta la portada.
    document.documentElement.scrollTop = 0;
  };

  return (
    <>
      <Header favoritas={favoritas} onQuitarFavorita={alternarFavorita} busqueda={busqueda} onBuscar={buscar} />
      {!termino && <Portada series={destacadas.series} cargando={destacadas.estado === "cargando"} onVerFicha={setSerieAbierta} />}
      <ListaSeries
        titulo={termino ? `Resultados para “${termino}”` : "Clásicos para arrancar"}
        series={series}
        estado={estado}
        onReintentar={reintentar}
        esFavorita={esFavorita}
        onAlternarFavorita={alternarFavorita}
        onVerFicha={setSerieAbierta}
      />
      <Footer />
      {serieAbierta && <FichaSerie serie={serieAbierta} esFavorita={esFavorita(serieAbierta)} onAlternarFavorita={alternarFavorita} onCerrar={() => setSerieAbierta(null)} />}
    </>
  );
}

export default App;
