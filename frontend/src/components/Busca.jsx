// Campo de busca controlado. A filtragem em si é feita por filtrarTarefas (utils).
export default function Busca({ value, onChange }) {
  return (
    <input
      type="search"
      className="busca"
      placeholder="Buscar por título ou descrição"
      aria-label="Buscar tarefas"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  )
}