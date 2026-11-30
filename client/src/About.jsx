function About({ goHome }) {
  return (
    <div className="about-container">
      
      <h1>About This App</h1>

      <h2>What this app does</h2>
      <p>
        This app gives you recipe recommendations from Sudan, India, and Indonesia. 
        You can explore dishes that people actually cook at home, not just what you find in restaurants.
      </p>
      <p>
        For Sudan, you will find dishes built around staples like kisra and gorrassa. 
        You might see recipes for salata aswad, a smoky eggplant and peanut butter salad, or learn about the 
        communal way meals are shared with family and guests.
      </p>
      <p>
        For India, you can explore the incredible range of regional cooking. India is not just one cuisine. 
        You might find a crispy masala dosa from the south, a buttery garlic naan from the north, or a fragrant 
        Hyderabadi biryani cooked in layers.
      </p>
      <p>
        For Indonesia, you will discover dishes from across the archipelago. Nasi goreng is often 
        called the national dish, but there is so much more, like slow-cooked beef rendang or the 
        peanut-sauce salad gado-gado.
      </p>

      <h2>Why we built this</h2>
      <p>
        Food is more than just something to eat. It is a way to share who you are. A dish can tell you about a family, 
        a history, and a place. We believe that recipes from Sudan, India, and Indonesia deserve to be shared in a way 
        that feels true to the people who actually cook and eat them every day.
      </p>
      <p>
        So often, food apps treat recipes as just a list of ingredients. We wanted to build something different. 
        This app is made with the voices of people from these three cultures at the center. We did not want to guess 
        what makes a dish authentic. We wanted to ask.
      </p>

      <h2>What you can expect from us </h2>
      <p>
        We built this app to be as thoughtful as the recipes inside it. Every screen is designed to be clear and easy to use. Every recommendation comes with context, not just a list of steps. And every culture represented here is shown with care — never as a trend, never as a shortcut. A simple experience, built with respect.
      </p>

      <button className="cta-btn" onClick={goHome}>Back to Home</button>

    </div>
  );
}

export default About;