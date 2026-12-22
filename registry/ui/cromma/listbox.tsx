// The list of options a field opens, drawn by styles/cromma/parts/listbox.css. A Select, a Combobox
// and an Autocomplete each make theirs of their own Base UI parts and wear its classes; an
// option whose label has a line under it is the same in the two that have them.

/** An option's words: its label, and the line under it where it has one. */
export function OptionWords({ label, detail }: { label: React.ReactNode; detail: React.ReactNode }) {
  const words = <span className="cromma-listbox-item-label">{label}</span>
  if (!detail) return words
  return (
    <span className="cromma-listbox-item-text">
      {words}
      <span className="cromma-listbox-item-detail">{detail}</span>
    </span>
  )
}
