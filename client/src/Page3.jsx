function Page3({ goHome }) {
  return (
    <div>
      <h1>Page 3 </h1>
      <p>This is the 3rd page.</p>
      <button className="cta-btn" onClick={goHome}>Back to Home</button>
    </div>
  );
}

export default Page3;