export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="logo">SWIFT<span>STEP</span></div>
        <p>Lightweight sport shoes built for speed. © {new Date().getFullYear()} SwiftStep</p>
      </div>
    </footer>
  );
}
