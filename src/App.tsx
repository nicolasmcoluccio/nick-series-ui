import { useEffect, useState } from "react";
import { Route, Routes, useLocation, useNavigationType } from "react-router";
import { traerSeriesDestacadas } from "./api/tvmaze";
import type { Serie } from "./types";
import { useBusquedaSeries } from "./hooks/useBusquedaSeries";
import { useBusquedaUrl } from "./hooks/useBusquedaUrl";
import { useFavoritas } from "./hooks/useFavoritas";
import { usePeticion } from "./hooks/usePeticion";
import { FILTROS_VACIOS } from "./utils/filtros";
import Header from "./components/Header";
import FichaSerie from "./components/FichaSerie";
import Footer from "./components/Footer";
import Inicio from "./pages/Inicio";
import NoEncontrada from "./pages/NoEncontrada";
import PaginaSerie from "./pages/PaginaSerie";

const SIN_SERIES: Serie[] = [];

function App() {
  const { favoritas, esFavorita, alternarFavorita } = useFavoritas();
  const { busqueda, buscar } = useBusquedaUrl();
  const [serieAbierta, setSerieAbierta] = useState<Serie | null>(null);
  // Vive acá para que no se pierda al entrar a una serie y volver.
  const [filtros, setFiltros] = useState(FILTROS_VACIOS);
  const resultados = useBusquedaSeries(busqueda);
  const { datos, estado, reintentar } = usePeticion("destacadas", traerSeriesDestacadas);
  const destacadas = { series: datos ?? SIN_SERIES, estado: estado === "inexistente" ? "error" : estado, reintentar } as const;

  const { pathname } = useLocation();
  const tipoNavegacion = useNavigationType();
  useEffect(() => {
    setSerieAbierta(null);
    // Al volver atrás el navegador restaura la posición; al avanzar se arranca desde arriba.
    if (tipoNavegacion !== "POP") document.documentElement.scrollTop = 0;
  }, [pathname]);

  return (
    <>
      <Header favoritas={favoritas} onQuitarFavorita={alternarFavorita} busqueda={busqueda} onBuscar={buscar} />
      <Routes>
        <Route
          path="/"
          element={<Inicio termino={busqueda.trim()} destacadas={destacadas} resultados={resultados} filtros={filtros} setFiltros={setFiltros} esFavorita={esFavorita} onAlternarFavorita={alternarFavorita} onVerFicha={setSerieAbierta} />}
        />
        <Route path="/serie/:id" element={<PaginaSerie esFavorita={esFavorita} onAlternarFavorita={alternarFavorita} />} />
        <Route path="*" element={<NoEncontrada />} />
      </Routes>
      <Footer />
      {serieAbierta && <FichaSerie serie={serieAbierta} esFavorita={esFavorita(serieAbierta)} onAlternarFavorita={alternarFavorita} onCerrar={() => setSerieAbierta(null)} />}
    </>
  );
}

export default App;
