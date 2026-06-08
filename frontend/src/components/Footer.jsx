const Footer = () => (
  <footer className="border-t border-stone-200 bg-white mt-auto">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-500">
        <p>
          © {new Date().getFullYear()} ShopCatalog. Built for internship submission.
        </p>
        <div className="flex items-center gap-4">
          <span>React + Vite</span>
          <span aria-hidden>·</span>
          <span>Node + Express</span>
          <span aria-hidden>·</span>
          <span>MongoDB Atlas</span>
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
