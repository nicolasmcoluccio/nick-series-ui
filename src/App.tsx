import { useState, useEffect } from "react";
import type { Serie } from "./types";
import { useBusquedaSeries } from "./hooks/useBusquedaSeries";
import Header from "./components/Header";
import Nosotros from "./components/Nosotros";
import ListaSeries from "./components/ListaSeries";
import Footer from "./components/Footer";

function App() {
  const [seriesFavoritas, agregarSerieFavorita] = useState<Serie[]>(() => JSON.parse(localStorage.getItem("seriesFavoritas") ?? "[]") ?? []);
  const [busquedaSerie, modificarBusqueda] = useState("");
  const { series, estado } = useBusquedaSeries(busquedaSerie);
  const [listaSerie, editarListaSerie] = useState<Serie[]>([]);

  useEffect(() => {
    localStorage.setItem("seriesFavoritas", JSON.stringify(seriesFavoritas));
  }, [seriesFavoritas]);

  useEffect(() => {
    editarListaSerie(series);
  }, [series]);

  return (
    <>
      <Header seriesFavoritas={seriesFavoritas} agregarSerie={agregarSerieFavorita} busquedaSerie={busquedaSerie} modificarBusqueda={modificarBusqueda} />
      <Nosotros />
      <ListaSeries listaSeries={listaSerie} editarListaSerie={editarListaSerie} seriesFavoritas={seriesFavoritas} agregarSerie={agregarSerieFavorita} busquedaSerie={busquedaSerie} estadoBusqueda={estado} listaSeriesPreFiltros={series} />
      <Footer />
    </>
  );
}

export default App;
