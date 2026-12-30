import type { Dispatch, SetStateAction } from "react";
import ListaSeries from "../components/ListaSeries";
import Portada from "../components/Portada";
import type { EstadoBusqueda } from "../hooks/useBusquedaSeries";
import { useTitulo } from "../hooks/useTitulo";
import type { Serie } from "../types";
import type { Filtros } from "../utils/filtros";

interface Listado {
  series: Serie[];
  estado: EstadoBusqueda;
  reintentar: () => void;
}

interface InicioProps {
  termino: string;
  destacadas: Listado;
  resultados: Listado;
  filtros: Filtros;
  setFiltros: Dispatch<SetStateAction<Filtros>>;
  esFavorita: (serie: Serie) => boolean;
  onAlternarFavorita: (serie: Serie) => void;
  onVerFicha: (serie: Serie) => void;
}

function Inicio({ termino, destacadas, resultados, filtros, setFiltros, esFavorita, onAlternarFavorita, onVerFicha }: InicioProps) {
  const { series, estado, reintentar } = termino ? resultados : destacadas;
  useTitulo(termino);

  return (
    <>
      {!termino && <Portada series={destacadas.series} cargando={destacadas.estado === "cargando"} onVerFicha={onVerFicha} />}
      <ListaSeries
        titulo={termino ? `Resultados para “${termino}”` : "Clásicos para arrancar"}
        series={series}
        estado={estado}
        onReintentar={reintentar}
        filtros={filtros}
        setFiltros={setFiltros}
        esFavorita={esFavorita}
        onAlternarFavorita={onAlternarFavorita}
        onVerFicha={onVerFicha}
      />
    </>
  );
}

export default Inicio;
