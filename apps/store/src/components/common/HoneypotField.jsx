/**
 * A field real visitors never see or fill in. Spam bots usually do, and the
 * API quietly drops anything that arrives with it filled.
 */
const HoneypotField = ({ value, onChange }) => (
  <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
    <label>
      Leave this empty
      <input type="text" name="website" tabIndex={-1} autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  </div>
)

export default HoneypotField
