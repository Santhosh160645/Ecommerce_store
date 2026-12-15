export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div>
          <h2>LapStore</h2>
          <p>Find laptops for work, study, gaming and creativity.</p>
        </div>
        <div>
          <h3>Shop</h3>
          <a href="#laptops">Trending laptops</a>
          <a href="#laptops">Browse by brand</a>
        </div>
        <div>
          <h3>Contact</h3>
          <p>support@lapstore.example</p>
          <p>+91 98765 43210</p>
        </div>
      </div>
      <p className="footer-bottom">© {new Date().getFullYear()} LapStore. All rights reserved.</p>
    </footer>
  );
}
