/* footer.js */
class AppFooter extends HTMLElement {
  connectedCallback() {
    this.render();
  }

  render() {
    this.innerHTML = `
      <footer class="footer">
        <div class="footer__grid">
          <div class="footer__brand">
            <div class="footer__brand-logo">
              <div class="footer__brand-logo-icon"><i class="fa-solid fa-wallet"></i></div>
              <span class="footer__brand-text">FinTrack Pro</span>
            </div>
            <p>Elegant personal finance software for tracking expenses, planning savings, and making smart financial decisions with clarity.</p>
          </div>

          <div>
            <h4 class="footer__title">Product</h4>
            <ul class="footer__links">
              <li><a href="#features" class="footer__link">Core Features</a></li>
              <li><a href="#preview" class="footer__link">Dashboard Preview</a></li>
              <li><a href="#faq" class="footer__link">FAQ</a></li>
            </ul>
          </div>

          <div>
            <h4 class="footer__title">Company</h4>
            <ul class="footer__links">
              <li><a href="#about" class="footer__link">About FinTrack Pro</a></li>
              <li><a href="#contact" class="footer__link">Contact</a></li>
              <li><a href="#" class="footer__link">Careers</a></li>
            </ul>
          </div>

          <div>
            <h4 class="footer__title">Support</h4>
            <ul class="footer__links">
              <li><a href="#" class="footer__link">Terms of Service</a></li>
              <li><a href="#" class="footer__link">Privacy Policy</a></li>
              <li><a href="#" class="footer__link">Help Center</a></li>
            </ul>
          </div>
        </div>

        <div class="footer__bottom">
          <p>&copy; 2026 FinTrack Pro. All rights reserved.</p>
          <div class="footer__socials">
            <a href="https://www.instagram.com/ihsan.funds/" class="footer__social-link" aria-label="Instagram"><i class="fa-brands fa-instagram"></i></a>
            <a href="https://github.com" class="footer__social-link" aria-label="GitHub"><i class="fa-brands fa-github"></i></a>
            <a href="https://mail.google.com/mail/?view=cm&fs=1&to=u706085@gmail.com" target="_blank" rel="noopener noreferrer" class="footer__social-link" aria-label="Email"><i class="fa-solid fa-envelope"></i></a>
            <a href="#contact" class="footer__social-link" aria-label="Location"><i class="fa-solid fa-location-dot"></i></a>
          </div>
        </div>
      </footer>
    `;
  }
}

customElements.define('app-footer', AppFooter);
export default AppFooter;
