import type { Integrante } from "../types";

const CANTIDAD = 12;

function Elenco({ elenco }: { elenco: Integrante[] }) {
  if (elenco.length === 0) return null;

  return (
    <section>
      <h2>Elenco</h2>
      <ul className="elenco">
        {elenco.slice(0, CANTIDAD).map(({ id, nombre, personaje, foto }) => (
          <li key={id}>
            {foto ? <img src={foto} alt="" loading="lazy" /> : <span className="elenco__sin-foto" aria-hidden="true">{nombre[0]}</span>}
            <strong>{nombre}</strong>
            <span>{personaje}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default Elenco;
