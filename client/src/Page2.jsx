function Page2({ goHome }) {
  return (
    <div>
      <h1>Page 2 </h1>
      <p>This is the 2nd page.</p>
      <button className="cta-btn" onClick={goHome}>Back to Home</button>
    </div>
  );
}

export default Page2;