export default function DefaultIcon({ size = 16 }) {
  return (
    <span
      className="default-icon"
      style={{ width: size, height: size }}
      aria-hidden="true"
    />
  );
}