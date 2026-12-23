import Form from 'next/form'

/** Buscador a la vista en la página de resultados. Funciona también sin JavaScript. */
export default function SearchField({ value = '' }: { value?: string }) {
  return (
    <Form action="/search" prefetch={false} role="search" className="search-field">
      <label htmlFor="search-q" className="sr-only">Busca una película, una serie o una persona</label>
      <input key={value} id="search-q" name="q" type="search" defaultValue={value} required autoComplete="off" enterKeyHint="search"
        placeholder="Película, serie o persona" />
      <button type="submit" className="ticket">Buscar</button>
    </Form>
  )
}
