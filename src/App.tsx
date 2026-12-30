import { useState } from "react";
import { useBusquedaSeries } from "./hooks/useBusquedaSeries";
import { useFavoritas } from "./hooks/useFavoritas";
import Header from "./components/Header";
import Portada from "./components/Portada";
import ListaSeries from "./components/ListaSeries";
import Footer from "./components/Footer";

function App() {
  const { favoritas, esFavorita, alternarFavorita } = useFavoritas();
  const [busqueda, setBusqueda] = useState("");
  const resultados = useBusquedaSeries(busqueda);
  const termino = busqueda.trim();

  const buscar = (texto: string) => {
    setBusqueda(texto);
    // Los resultados arrancan arriba de todo, porque al buscar se oculta la portada.
    document.documentElement.scrollTop = 0;
  };

  return (
    <>
      <Header favoritas={favoritas} onQuitarFavorita={alternarFavorita} busqueda={busqueda} onBuscar={buscar} />
      {!termino && <Portada />}
      <ListaSeries
        titulo={termino ? `Resultados para “${termino}”` : "Series"}
        series={resultados.series}
        estado={resultados.estado}
        onReintentar={resultados.reintentar}
        esFavorita={esFavorita}
        onAlternarFavorita={alternarFavorita}
      />
      <Footer />
    </>
  );
}

export default App;
