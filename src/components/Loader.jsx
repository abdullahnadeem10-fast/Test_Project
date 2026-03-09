function Loader() {
  return (
    <div className="loader" role="status" aria-live="polite" aria-label="Loading">
      <span className="loader__spinner" />
      <p className="loader__label">
        Loading
        <span className="loader__dot" aria-hidden="true">.</span>
        <span className="loader__dot loader__dot--delay-1" aria-hidden="true">.</span>
        <span className="loader__dot loader__dot--delay-2" aria-hidden="true">.</span>
      </p>
    </div>
  );
}

export default Loader;
