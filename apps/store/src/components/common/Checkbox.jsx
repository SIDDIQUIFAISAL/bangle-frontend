import { Check } from 'lucide-react'

/**
 * Rounded checkbox or radio in the site's ink colour. The native input stays in
 * place (visually restyled) so keyboard use, labels and screen readers still work.
 */
const Checkbox = ({ type = 'checkbox', className = '', ...props }) => (
  <span className={`relative flex items-center justify-center w-[18px] h-[18px] flex-shrink-0 ${className}`}>
    <input
      type={type}
      className={`peer appearance-none w-full h-full border border-ink/30 bg-white cursor-pointer transition-[background-color,border-color,box-shadow] duration-200 hover:border-ink checked:border-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/20 focus-visible:ring-offset-1 ${
        type === 'radio'
          ? 'rounded-full checked:bg-white checked:shadow-[inset_0_0_0_4px_var(--color-ink)]'
          : 'rounded-[5px] checked:bg-ink'
      }`}
      {...props}
    />
    {type !== 'radio' && (
      <Check
        size={12}
        strokeWidth={3}
        aria-hidden="true"
        className="pointer-events-none absolute text-paper opacity-0 scale-50 transition-[opacity,scale] duration-200 peer-checked:opacity-100 peer-checked:scale-100"
      />
    )}
  </span>
)

export default Checkbox
