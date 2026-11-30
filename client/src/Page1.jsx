function Page1({ goHome }) {
  return (
    <div>
      <h1>Page 1 </h1>
      <p>This is the first page.</p>
      <button className="cta-btn" onClick={goHome}>Back to Home</button>
    </div>
  );
}

export default Page1;