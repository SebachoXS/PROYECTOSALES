import Link from "next/link";

export type Miga = { texto: string; href?: string };

/** Ruta de navegación: Empresas / Empresa / Escenario / Pantalla actual. */
export default function Migas({ items }: { items: Miga[] }) {
  return (
    <nav aria-label="Ruta de navegación">
      <ol className="migas">
        {items.map((item, indice) => {
          const esUltima = indice === items.length - 1;
          return (
            <li key={`${item.texto}-${indice}`}>
              {item.href && !esUltima ? (
                <Link href={item.href}>{item.texto}</Link>
              ) : (
                <span aria-current={esUltima ? "page" : undefined}>{item.texto}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
