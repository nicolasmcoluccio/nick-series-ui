import type { Integrante } from "../types";

const CANTIDAD = 12;

function Elenco({ elenco }: { elenco: Integrante[] }) {
  if (elenco.length === 0) return null;

  return (
    <section>
      <h2>Elenco</h2>
      <ul className="elenco">
        {elenco.slice(0, CANTIDAD).map(({ person, character }) => (
          <li key={`${person.id}-${character.id}`}>
            {person.image ? <img src={person.image.medium} alt="" loading="lazy" /> : <span className="elenco__sin-foto" aria-hidden="true">{person.name[0]}</span>}
            <strong>{person.name}</strong>
            <span>{character.name}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default Elenco;
